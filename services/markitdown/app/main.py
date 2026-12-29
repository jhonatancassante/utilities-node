"""Serviço de conversão de arquivos para Markdown (Microsoft MarkItDown).

Expõe duas rotas:

- ``GET /health``: estado do serviço e recursos disponíveis (ex.: OCR).
- ``POST /convert``: recebe um arquivo (multipart) e devolve o Markdown.

Só converte formatos de texto, documentos e planilhas (sem OCR, áudio ou
vídeo). ``POST /convert`` exige um tíquete assinado pelo site (cabeçalho
``Authorization: Bearer``), emitido só para usuários autorizados e com a cota
mensal já reservada. Configuração por variáveis de ambiente (veja
``README.md``).
"""

from __future__ import annotations

import base64
import binascii
import csv
import hashlib
import hmac
import io
import json
import logging
import os
import threading
import time
from dataclasses import dataclass
from pathlib import PurePath
from typing import Any

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from markitdown import MarkItDown, StreamInfo
from markitdown import __version__ as MARKITDOWN_VERSION

from app.pdf_columns import extract_columns_markdown

CHUNK_SIZE = 1024 * 1024
# Folga do corpo multipart (cabeçalhos e delimitadores) além do arquivo em si.
MULTIPART_OVERHEAD = CHUNK_SIZE
TICKET_VERSION = 1
MIN_SECRET_LENGTH = 32

# Formatos aceitos: texto, documentos e planilhas. Áudio, vídeo e imagens ficam
# de fora (exigiriam ffmpeg/exiftool ou um modelo de visão pago).
SUPPORTED_EXTENSIONS = (
    ".pdf",
    ".docx",
    ".pptx",
    ".xlsx",
    ".xls",
    ".csv",
    ".json",
    ".xml",
    ".html",
    ".htm",
    ".txt",
    ".md",
    ".markdown",
    ".epub",
    ".msg",
    ".zip",
    ".ipynb",
    ".rss",
    ".atom",
)


@dataclass(frozen=True)
class Settings:
    max_upload_mb: int
    max_concurrency: int
    allowed_origins: tuple[str, ...]
    # Segredo compartilhado com o site, usado para conferir os tíquetes.
    signing_secret: str = ""
    # Só para desenvolvimento local: aceita envios sem tíquete.
    allow_anonymous: bool = False

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024


def load_settings(env: dict[str, str] | None = None) -> Settings:
    env = os.environ if env is None else env
    origins = tuple(
        origin.strip()
        for origin in env.get("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
        if origin.strip()
    )

    return Settings(
        max_upload_mb=int(env.get("MAX_UPLOAD_MB", "100")),
        max_concurrency=int(env.get("MAX_CONCURRENCY", "1")),
        allowed_origins=origins,
        signing_secret=env.get("MARKITDOWN_SIGNING_SECRET", ""),
        allow_anonymous=env.get("ALLOW_ANONYMOUS", "").lower() == "true",
    )


def _b64decode(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))


def verify_ticket(
    token: str, secret: str, now: float | None = None
) -> dict[str, Any] | None:
    """Confere um tíquete emitido pelo site (lib/server/markitdown-ticket.ts).

    Formato: ``<payload>.<assinatura>`` em base64url; a assinatura é o
    HMAC-SHA256 do payload. Devolve o conteúdo ou ``None`` se for inválido ou
    estiver expirado.
    """
    parts = token.split(".")

    if len(parts) != 2 or not parts[0] or not parts[1] or not secret:
        return None

    expected = base64.urlsafe_b64encode(
        hmac.new(secret.encode(), parts[0].encode(), hashlib.sha256).digest()
    ).rstrip(b"=")

    if not hmac.compare_digest(expected, parts[1].encode()):
        return None

    try:
        payload = json.loads(_b64decode(parts[0]))
    except (ValueError, binascii.Error):
        return None

    if not isinstance(payload, dict) or payload.get("v") != TICKET_VERSION:
        return None

    expires_at = payload.get("exp")
    max_bytes = payload.get("max")

    if (
        not isinstance(expires_at, (int, float))
        or not isinstance(max_bytes, int)
        or not isinstance(payload.get("ext"), str)
        or not isinstance(payload.get("jti"), str)
    ):
        return None

    if expires_at <= (time.time() if now is None else now):
        return None

    return payload


class UsedTickets:
    """Guarda os tíquetes já usados (cada um vale para um único envio).

    A memória é por instância; como o tíquete também expira em minutos, o
    pior caso com várias instâncias é um reaproveitamento dentro da validade,
    limitado ao tamanho reservado no tíquete.
    """

    def __init__(self) -> None:
        self._used: dict[str, float] = {}
        self._lock = threading.Lock()

    def consume(self, ticket_id: str, expires_at: float) -> bool:
        now = time.time()

        with self._lock:
            self._used = {
                key: expiry for key, expiry in self._used.items() if expiry > now
            }

            if ticket_id in self._used:
                return False

            self._used[ticket_id] = expires_at
            return True


def create_app(
    settings: Settings | None = None,
    converter: MarkItDown | None = None,
) -> FastAPI:
    settings = settings or load_settings()

    if not settings.allow_anonymous and len(settings.signing_secret) < MIN_SECRET_LENGTH:
        raise RuntimeError(
            "Defina MARKITDOWN_SIGNING_SECRET com pelo menos "
            f"{MIN_SECRET_LENGTH} caracteres (o mesmo valor do site). Para "
            "desenvolvimento local sem tíquetes, use ALLOW_ANONYMOUS=true."
        )

    # Sem plugins e sem cliente de LLM: nada sai do servidor e não há custo.
    converter = converter or MarkItDown(enable_plugins=False)
    slots = threading.BoundedSemaphore(settings.max_concurrency)
    used_tickets = UsedTickets()

    app = FastAPI(title="Utilities MarkItDown", docs_url=None, redoc_url=None)

    @app.middleware("http")
    async def require_ticket(request: Request, call_next):
        """Recusa envios sem tíquete válido antes de receber o corpo."""
        if request.method != "POST" or request.url.path != "/convert":
            return await call_next(request)

        limit = settings.max_upload_bytes

        if not settings.allow_anonymous:
            authorization = request.headers.get("authorization", "")
            scheme, _, token = authorization.partition(" ")
            payload = (
                verify_ticket(token.strip(), settings.signing_secret)
                if scheme.lower() == "bearer"
                else None
            )

            if payload is None:
                return JSONResponse(
                    status_code=401,
                    content={
                        "detail": "Envio não autorizado ou expirado. Recarregue "
                        "a página e tente novamente."
                    },
                )

            request.state.ticket = payload
            limit = min(limit, payload["max"])

        content_length = request.headers.get("content-length", "")

        if content_length.isdigit() and int(content_length) > limit + MULTIPART_OVERHEAD:
            return JSONResponse(
                status_code=413,
                content={
                    "detail": f"O arquivo excede o limite de {limit // (1024 * 1024)} MB."
                },
            )

        return await call_next(request)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(settings.allowed_origins),
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
    )

    @app.get("/health")
    def health():
        return {
            "status": "ok",
            "markitdownVersion": MARKITDOWN_VERSION,
            "maxUploadMb": settings.max_upload_mb,
            "extensions": list(SUPPORTED_EXTENSIONS),
        }

    @app.post("/convert")
    def convert(request: Request, file: UploadFile = File(...)):
        filename = PurePath(file.filename or "arquivo").name
        extension = PurePath(filename).suffix.lower()

        if extension not in SUPPORTED_EXTENSIONS:
            raise HTTPException(
                status_code=422,
                detail="Este tipo de arquivo não é suportado. Envie PDF, Word, "
                "Excel, PowerPoint, HTML, CSV, JSON, XML, EPUB, TXT ou ZIP.",
            )

        limit = settings.max_upload_bytes
        ticket = getattr(request.state, "ticket", None)

        if ticket is not None:
            if extension != ticket["ext"]:
                raise HTTPException(
                    status_code=403,
                    detail="O arquivo enviado não corresponde ao que foi autorizado.",
                )

            limit = min(limit, ticket["max"])

        size = measure_upload(file, limit)

        if size == 0:
            raise HTTPException(status_code=400, detail="O arquivo enviado está vazio.")

        stream_info = StreamInfo(
            extension=extension,
            filename=filename,
            mimetype=file.content_type
            if file.content_type and file.content_type != "application/octet-stream"
            else None,
        )

        if not slots.acquire(blocking=False):
            raise HTTPException(
                status_code=503,
                detail="O servidor está ocupado. Tente novamente em instantes.",
            )

        try:
            # Só depois de conseguir a vaga: com o serviço ocupado, o mesmo
            # tíquete (e a cota já reservada) serve para tentar de novo.
            if ticket is not None and not used_tickets.consume(
                ticket["jti"], ticket["exp"]
            ):
                raise HTTPException(
                    status_code=401,
                    detail="Este envio já foi usado. Recarregue a página e "
                    "tente novamente.",
                )

            if extension == ".csv":
                source: Any = io.BytesIO(normalize_csv(file.file.read()))
            else:
                # O upload já está em um arquivo temporário: o MarkItDown lê dele
                # direto, sem copiar até 100 MB para a memória.
                source = as_buffered_stream(file)

            columns_markdown = read_pdf_columns(source) if extension == ".pdf" else None

            if columns_markdown is not None:
                return {
                    "filename": filename,
                    "title": None,
                    "markdown": columns_markdown,
                }

            result = converter.convert_stream(source, stream_info=stream_info)
        except HTTPException:
            raise
        except Exception as error:  # noqa: BLE001 - qualquer falha vira 422
            name = type(error).__name__

            if name in {"ResourceLimitExceeded", "ArchiveLimitExceeded"}:
                raise HTTPException(
                    status_code=422,
                    detail="O conteúdo deste arquivo é grande ou complexo demais "
                    "para ser convertido.",
                ) from error

            if name in {
                "UnsupportedFormatException",
                "FileConversionException",
                "MissingDependencyException",
            }:
                raise HTTPException(
                    status_code=422,
                    detail="Não foi possível converter este tipo de arquivo.",
                ) from error

            raise HTTPException(
                status_code=500, detail="Falha inesperada ao converter o arquivo."
            ) from error
        finally:
            slots.release()

        return {
            "filename": filename,
            "title": result.title,
            "markdown": result.markdown,
        }

    return app


def read_pdf_columns(source: Any) -> str | None:
    """Lê PDFs de várias colunas na ordem certa; ``None`` se não houver colunas.

    Qualquer falha devolve ``None`` e o MarkItDown converte o arquivo como
    sempre.
    """
    try:
        return extract_columns_markdown(source)
    except Exception:  # noqa: BLE001 - o MarkItDown assume a conversão
        logging.exception("Falha ao ler o PDF em colunas")
        return None
    finally:
        source.seek(0)


def normalize_csv(data: bytes) -> bytes:
    """Converte CSV com ponto e vírgula, tabulação ou barra vertical em vírgula.

    O MarkItDown só entende CSV separado por vírgula; planilhas exportadas no
    Brasil costumam usar ponto e vírgula e acabariam numa coluna só.
    """
    # Aceita UTF-8 (com ou sem BOM) e Latin-1, as codificações mais comuns.
    for encoding in ("utf-8-sig", "latin-1"):
        try:
            text = data.decode(encoding)
            break
        except UnicodeDecodeError:
            continue

    try:
        dialect = csv.Sniffer().sniff(text[:4096], delimiters=",;\t|")

    except csv.Error:
        return data

    if dialect.delimiter == ",":
        return data

    dialect.doublequote = True
    dialect.strict = True

    try:
        rows = list(csv.reader(io.StringIO(text), dialect))
    except csv.Error:
        # Aspas sem par, como em `3/4"`: são só mais um caractere do texto.
        rows = csv.reader(
            io.StringIO(text), delimiter=dialect.delimiter, quoting=csv.QUOTE_NONE
        )

    output = io.StringIO()
    csv.writer(output, lineterminator="\n").writerows(rows)

    return output.getvalue().encode("utf-8")


def as_buffered_stream(upload: UploadFile) -> Any:
    """Devolve o fluxo binário do upload no formato que o MarkItDown exige.

    O ``SpooledTemporaryFile`` do Starlette guarda o fluxo real em ``_file``
    (um ``BytesIO`` ou um ``BufferedRandom``, ambos ``BufferedIOBase``). Se a
    implementação mudar, cai na cópia em memória.
    """
    inner = getattr(upload.file, "_file", upload.file)

    if isinstance(inner, io.BufferedIOBase):
        inner.seek(0)
        return inner

    upload.file.seek(0)
    return io.BytesIO(upload.file.read())


def measure_upload(upload: UploadFile, limit: int) -> int:
    """Mede o upload (já gravado em arquivo temporário) e recusa o que passa do limite (413)."""
    upload.file.seek(0, io.SEEK_END)
    size = upload.file.tell()
    upload.file.seek(0)

    if size > limit:
        raise HTTPException(
            status_code=413,
            detail=f"O arquivo excede o limite de {limit // (1024 * 1024)} MB.",
        )

    return size

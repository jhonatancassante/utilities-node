"""Serviço de conversão de arquivos para Markdown (Microsoft MarkItDown).

Expõe duas rotas:

- ``GET /health``: estado do serviço e recursos disponíveis (ex.: OCR).
- ``POST /convert``: recebe um arquivo (multipart) e devolve o Markdown.

Só converte formatos de texto, documentos e planilhas (sem OCR, áudio ou
vídeo). Configuração por variáveis de ambiente (veja ``README.md``).
"""

from __future__ import annotations

import csv
import io
import os
import threading
from dataclasses import dataclass
from pathlib import PurePath

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from markitdown import MarkItDown, StreamInfo
from markitdown import __version__ as MARKITDOWN_VERSION

CHUNK_SIZE = 1024 * 1024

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
        max_upload_mb=int(env.get("MAX_UPLOAD_MB", "25")),
        max_concurrency=int(env.get("MAX_CONCURRENCY", "2")),
        allowed_origins=origins,
    )


def create_app(
    settings: Settings | None = None,
    converter: MarkItDown | None = None,
) -> FastAPI:
    settings = settings or load_settings()
    # Sem plugins e sem cliente de LLM: nada sai do servidor e não há custo.
    converter = converter or MarkItDown(enable_plugins=False)
    slots = threading.BoundedSemaphore(settings.max_concurrency)

    app = FastAPI(title="Utilities MarkItDown", docs_url=None, redoc_url=None)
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
    def convert(file: UploadFile = File(...)):
        filename = PurePath(file.filename or "arquivo").name
        extension = PurePath(filename).suffix.lower()

        if extension not in SUPPORTED_EXTENSIONS:
            raise HTTPException(
                status_code=422,
                detail="Este tipo de arquivo não é suportado. Envie PDF, Word, "
                "Excel, PowerPoint, HTML, CSV, JSON, XML, EPUB, TXT ou ZIP.",
            )

        data = read_limited(file, settings.max_upload_bytes)

        if not data:
            raise HTTPException(status_code=400, detail="O arquivo enviado está vazio.")

        if extension == ".csv":
            data = normalize_csv(data)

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
            result = converter.convert_stream(io.BytesIO(data), stream_info=stream_info)
        except HTTPException:
            raise
        except Exception as error:  # noqa: BLE001 - qualquer falha vira 422
            name = type(error).__name__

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

    output = io.StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerows(csv.reader(io.StringIO(text), dialect))

    return output.getvalue().encode("utf-8")


def read_limited(upload: UploadFile, limit: int) -> bytes:
    """Lê o upload em blocos e recusa arquivos acima do limite (HTTP 413)."""
    buffer = bytearray()

    while chunk := upload.file.read(CHUNK_SIZE):
        buffer.extend(chunk)

        if len(buffer) > limit:
            raise HTTPException(
                status_code=413,
                detail=f"O arquivo excede o limite de {limit // (1024 * 1024)} MB.",
            )

    return bytes(buffer)


app = create_app()

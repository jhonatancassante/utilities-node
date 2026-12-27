import io

import pytest
from docx import Document
from fastapi.testclient import TestClient

from app.main import Settings, create_app
from markitdown import MarkItDown


def make_settings(**overrides):
    values = {
        "max_upload_mb": 1,
        "max_concurrency": 2,
        "allowed_origins": ("http://localhost:3000",),
        "allow_anonymous": True,
    }
    values.update(overrides)
    return Settings(**values)


@pytest.fixture()
def client():
    settings = make_settings()
    return TestClient(create_app(settings, MarkItDown(enable_plugins=False)))


def post(client, name, content, mime="application/octet-stream", **data):
    return client.post(
        "/convert", files={"file": (name, content, mime)}, data=data
    )


def test_health_informa_recursos(client):
    body = client.get("/health").json()

    assert body["status"] == "ok"
    assert "ocr" not in body
    assert body["maxUploadMb"] == 1
    assert ".pdf" in body["extensions"]
    assert ".mp3" not in body["extensions"]


def test_converte_csv_em_tabela(client):
    response = post(client, "dados.csv", b"nome,idade\nAna,30\nBia,25\n", "text/csv")

    assert response.status_code == 200
    markdown = response.json()["markdown"]
    assert "| nome | idade |" in markdown
    assert "| Ana | 30 |" in markdown


def test_csv_com_ponto_e_virgula_e_latin1(client):
    content = "nome;cidade\nJosé;São Paulo\nAna;Recife\n".encode("latin-1")
    markdown = post(client, "dados.csv", content, "text/csv").json()["markdown"]

    assert "| nome | cidade |" in markdown
    assert "| José | São Paulo |" in markdown


@pytest.mark.parametrize("row_count", [6, 12000])
def test_csv_com_aspas_sem_par(client, row_count):
    rows = [f"{n};Tubo;9,90" for n in range(row_count)]
    rows[3] = '3;"Tubo 3/4;9,90'
    content = "\n".join(["item;nome;valor", *rows]).encode()
    response = post(client, "itens.csv", content, "text/csv")

    assert response.status_code == 200
    markdown = response.json()["markdown"]
    assert '| 3 | "Tubo 3/4 | 9,90 |' in markdown
    assert "| 4 | Tubo | 9,90 |" in markdown


def test_csv_com_separador_e_aspas_dentro_do_texto(client):
    content = b'item;nome\n1;"a;b"\n2;"x ""y"""\n'
    markdown = post(client, "itens.csv", content, "text/csv").json()["markdown"]

    assert "| 1 | a;b |" in markdown
    assert '| 2 | x "y" |' in markdown


def test_converte_html(client):
    html = b"<html><body><h1>Titulo</h1><p>Ola <b>mundo</b></p></body></html>"
    response = post(client, "pagina.html", html, "text/html")

    assert response.status_code == 200
    assert "# Titulo" in response.json()["markdown"]
    assert "**mundo**" in response.json()["markdown"]


def test_converte_docx(client):
    document = Document()
    document.add_heading("Relatório", level=1)
    document.add_paragraph("Texto do parágrafo.")
    buffer = io.BytesIO()
    document.save(buffer)

    response = post(client, "relatorio.docx", buffer.getvalue())

    assert response.status_code == 200
    markdown = response.json()["markdown"]
    assert "# Relatório" in markdown
    assert "Texto do parágrafo." in markdown


def test_converte_json_e_texto(client):
    assert post(client, "a.json", b'{"a": 1}', "application/json").status_code == 200
    assert "ola" in post(client, "a.txt", b"ola", "text/plain").json()["markdown"]


def test_arquivo_vazio_e_recusado(client):
    response = post(client, "vazio.txt", b"")

    assert response.status_code == 400


def test_arquivo_acima_do_limite_e_recusado(client):
    response = post(client, "grande.txt", b"x" * (1024 * 1024 + 1), "text/plain")

    assert response.status_code == 413


def test_cors_permite_apenas_origens_configuradas(client):
    allowed = client.get("/health", headers={"Origin": "http://localhost:3000"})
    denied = client.get("/health", headers={"Origin": "http://outro.site"})

    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:3000"
    assert "access-control-allow-origin" not in denied.headers


def test_converte_xlsx(client):
    from openpyxl import Workbook

    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Planilha"
    sheet.append(["produto", "preco"])
    sheet.append(["caneta", 3])
    buffer = io.BytesIO()
    workbook.save(buffer)

    response = post(client, "planilha.xlsx", buffer.getvalue())

    assert response.status_code == 200
    assert "## Planilha" in response.json()["markdown"]
    assert "| caneta | 3 |" in response.json()["markdown"]


def test_converte_pdf_com_texto(client):
    import pymupdf

    pdf = pymupdf.open()
    pdf.new_page().insert_text((72, 72), "Texto do PDF")
    response = post(client, "arquivo.pdf", pdf.tobytes(), "application/pdf")

    assert response.status_code == 200
    assert "Texto do PDF" in response.json()["markdown"]


def test_tipo_nao_suportado_retorna_422(client):
    response = post(client, "binario.xyz", bytes(range(256)) * 4)

    assert response.status_code == 422
    assert "não é suportado" in response.json()["detail"]


def test_arquivo_sem_extensao_e_recusado(client):
    assert post(client, "semextensao", b"ola").status_code == 422


def test_limite_de_recursos_do_markitdown_retorna_422():
    class ResourceLimitExceeded(Exception):
        pass

    class ConversorQueEstoura:
        def convert_stream(self, *args, **kwargs):
            raise ResourceLimitExceeded("PDF total character limit exceeded")

    client = TestClient(create_app(make_settings(), ConversorQueEstoura()))
    response = post(client, "enorme.pdf", b"%PDF-1.4 conteudo")

    assert response.status_code == 422
    assert "grande ou complexo demais" in response.json()["detail"]


def test_falha_inesperada_nao_expoe_o_erro_interno():
    class ConversorComDefeito:
        def convert_stream(self, *args, **kwargs):
            raise ValueError("detalhe interno")

    client = TestClient(create_app(make_settings(), ConversorComDefeito()))
    response = post(client, "a.txt", b"ola")

    assert response.status_code == 500
    assert response.json() == {"detail": "Falha inesperada ao converter o arquivo."}

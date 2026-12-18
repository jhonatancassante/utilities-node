import io

import pymupdf
from fastapi.testclient import TestClient
from markitdown import MarkItDown

from app.main import Settings, create_app
from app.pdf_columns import extract_columns_markdown, split_regions


def make_pdf(draw):
    pdf = pymupdf.open()
    draw(pdf.new_page())
    return pdf.tobytes()


def write_lines(page, x, prefix, count=10, top=120):
    for index in range(count):
        page.insert_text(
            (x, top + index * 14),
            f"{prefix} linha {index + 1} com varias palavras de texto corrido",
            fontsize=9,
        )


def two_columns(page):
    page.insert_text((72, 80), "Titulo que ocupa a largura toda da pagina", fontsize=16)
    write_lines(page, 50, "ESQUERDA")
    write_lines(page, 320, "DIREITA")


def read(content):
    return extract_columns_markdown(io.BytesIO(content))


def test_le_a_coluna_da_esquerda_inteira_antes_da_direita():
    markdown = read(make_pdf(two_columns))

    assert markdown.index("Titulo") < markdown.index("ESQUERDA linha 1 ")
    assert markdown.index("ESQUERDA linha 10") < markdown.index("DIREITA linha 1 ")
    # Nenhuma linha mistura as duas colunas.
    assert all(
        not ("ESQUERDA" in line and "DIREITA" in line)
        for line in markdown.splitlines()
    )


def test_pagina_de_coluna_unica_devolve_none():
    def single(page):
        write_lines(page, 72, "UNICA", count=20)

    assert read(make_pdf(single)) is None


def test_tabela_nao_e_dividida_em_colunas():
    def table(page):
        for row in range(12):
            for column, x in enumerate((60, 200, 340)):
                page.insert_text((x, 100 + row * 14), f"c{row}{column}", fontsize=9)

    assert read(make_pdf(table)) is None


def test_split_regions_ignora_lista_vazia():
    assert split_regions([]) == ([], False)


def test_endpoint_usa_a_ordem_das_colunas():
    settings = Settings(
        max_upload_mb=1,
        max_concurrency=1,
        allowed_origins=("http://localhost:3000",),
        allow_anonymous=True,
    )
    client = TestClient(create_app(settings, MarkItDown(enable_plugins=False)))
    response = client.post(
        "/convert",
        files={"file": ("duas.pdf", make_pdf(two_columns), "application/pdf")},
    )

    markdown = response.json()["markdown"]
    assert response.status_code == 200
    assert markdown.index("ESQUERDA linha 10") < markdown.index("DIREITA linha 1 ")

"""Leitura de PDFs em colunas na ordem certa.

O MarkItDown lê o PDF linha por linha, da esquerda para a direita. Em um PDF de
duas colunas isso mistura o fim de uma linha da coluna 1 com o começo da mesma
linha da coluna 2. Este módulo corta cada página em regiões (corte XY: faixas
verticais sem texto separam colunas; faixas horizontais sem texto separam
blocos) e lê uma região por vez: coluna inteira da esquerda, depois a da
direita, e assim por diante.

Só age quando encontra colunas de texto corrido. Tabelas e formulários (células
com poucas palavras) não são divididos. Se nenhuma página tiver colunas,
``extract_columns_markdown`` devolve ``None`` e o MarkItDown converte como
sempre.
"""

from __future__ import annotations

from statistics import median
from typing import Any, BinaryIO

# Função interna do MarkItDown: por isso a versão é fixa no requirements.txt.
from markitdown.converters._pdf_converter import _extract_form_content_from_words

# Largura mínima (em pontos) do vão em branco que separa duas colunas.
MIN_GUTTER = 10
# Cada lado de um corte vertical precisa ter linhas e palavras suficientes e
# ser texto corrido (e não células de tabela).
MIN_COLUMN_LINES = 6
MIN_WORDS_PER_LINE = 4
MAX_DEPTH = 12
MAX_PAGES = 400
MAX_CHARACTERS = 2_000_000
# Proporção da altura da linha que separa parágrafos na saída.
PARAGRAPH_GAP = 0.75


def _group_lines(words: list[dict[str, Any]]) -> list[list[dict[str, Any]]]:
    """Agrupa palavras que estão na mesma linha (mesma altura aproximada)."""
    lines: list[list[dict[str, Any]]] = []
    reference = 0.0

    for word in sorted(words, key=lambda item: (item["top"], item["x0"])):
        height = word["bottom"] - word["top"]

        if lines and abs(word["top"] - reference) <= 0.5 * height:
            lines[-1].append(word)
        else:
            lines.append([word])
            reference = word["top"]

    return lines


def _is_prose(words: list[dict[str, Any]]) -> bool:
    lines = _group_lines(words)

    return (
        len(lines) >= MIN_COLUMN_LINES
        and len(words) / len(lines) >= MIN_WORDS_PER_LINE
    )


def _gaps(intervals: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Vãos entre intervalos (depois de unir os que se sobrepõem)."""
    merged: list[list[float]] = []

    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])

    return [
        (merged[index][1], merged[index + 1][0])
        for index in range(len(merged) - 1)
    ]


def _vertical_cut(words: list[dict[str, Any]]) -> float | None:
    """Posição do vão vertical mais largo que separa duas colunas de texto."""
    gaps = _gaps([(word["x0"], word["x1"]) for word in words])

    for start, end in sorted(gaps, key=lambda gap: gap[0] - gap[1]):
        if end - start < MIN_GUTTER:
            break

        middle = (start + end) / 2
        left = [word for word in words if word["x1"] <= middle]
        right = [word for word in words if word["x0"] >= middle]

        if _is_prose(left) and _is_prose(right):
            return middle

    return None


def _horizontal_cuts(words: list[dict[str, Any]]) -> list[float]:
    """Posições dos vãos horizontais maiores que a altura típica de uma linha."""
    height = median(word["bottom"] - word["top"] for word in words)
    threshold = max(6.0, height)

    return [
        (start + end) / 2
        for start, end in _gaps([(word["top"], word["bottom"]) for word in words])
        if end - start >= threshold
    ]


def split_regions(
    words: list[dict[str, Any]], depth: int = 0
) -> tuple[list[list[dict[str, Any]]], bool]:
    """Divide as palavras de uma página em regiões, na ordem de leitura.

    Devolve as regiões e se houve algum corte entre colunas.
    """
    if not words:
        return [], False

    if depth < MAX_DEPTH:
        cut = _vertical_cut(words)

        if cut is not None:
            left = [word for word in words if word["x1"] <= cut]
            right = [word for word in words if word["x0"] >= cut]
            left_regions, _ = split_regions(left, depth + 1)
            right_regions, _ = split_regions(right, depth + 1)

            return left_regions + right_regions, True

        cuts = _horizontal_cuts(words)

        if cuts:
            bands: list[list[dict[str, Any]]] = [[] for _ in range(len(cuts) + 1)]

            for word in words:
                middle = (word["top"] + word["bottom"]) / 2
                bands[sum(1 for cut_at in cuts if cut_at < middle)].append(word)

            regions: list[list[dict[str, Any]]] = []
            found = False

            index = 0

            while index < len(bands):
                # Faixas vizinhas separadas pelo mesmo vão são uma só coluna
                # com vários parágrafos: lê juntas para não intercalar os lados.
                # shortcut: testa todos os pares de faixas (até ~80 por página,
                # limite do vão mínimo); se ficar lento, guarde os cortes.
                end = next(
                    (
                        end
                        for end in range(len(bands), index + 1, -1)
                        if (index, end) != (0, len(bands))
                        and _vertical_cut(sum(bands[index:end], [])) is not None
                    ),
                    index + 1,
                )
                block_regions, block_found = split_regions(
                    sum(bands[index:end], []), depth + 1
                )
                regions += block_regions
                found = found or block_found
                index = end

            return regions, found

    return [words], False


def _region_text(page: Any, words: list[dict[str, Any]]) -> str:
    """Texto de uma região, com linha em branco entre parágrafos."""
    bbox = (
        min(word["x0"] for word in words) - 0.5,
        min(word["top"] for word in words) - 0.5,
        max(word["x1"] for word in words) + 0.5,
        max(word["bottom"] for word in words) + 0.5,
    )
    lines = page.within_bbox(bbox, strict=False).extract_text_lines(return_chars=False)
    parts: list[str] = []
    previous = None

    for line in lines:
        text = line["text"].strip()

        if not text:
            continue

        if previous is not None:
            height = line["bottom"] - line["top"]

            if line["top"] - previous["bottom"] > PARAGRAPH_GAP * height:
                parts.append("")

        parts.append(text)
        previous = line

    return "\n".join(parts)


def extract_columns_markdown(stream: BinaryIO) -> str | None:
    """Texto do PDF lido coluna a coluna, ou ``None`` se não houver colunas."""
    import pdfplumber

    pages: list[str] = []
    has_columns = False
    characters = 0

    with pdfplumber.open(stream) as pdf:
        if len(pdf.pages) > MAX_PAGES:
            return None

        for page in pdf.pages:
            words = page.extract_words()
            regions, columns = split_regions(words)
            has_columns = has_columns or columns
            # Página sem colunas pode ter tabela: usa o mesmo leitor do MarkItDown.
            text = (not columns and _extract_form_content_from_words(page)) or (
                "\n\n".join(
                    block
                    for block in (_region_text(page, region) for region in regions)
                    if block
                )
            )
            characters += len(text)
            page.flush_cache()

            if characters > MAX_CHARACTERS:
                return None

            if text:
                pages.append(text)

    return "\n\n".join(pages).strip() if has_columns else None

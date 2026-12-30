// Regras do Divisor de PDF, independentes de React. O processamento ocorre
// no navegador: os arquivos não são enviados ao servidor. `pdf-lib` e `jszip`
// são importados sob demanda, dentro das funções que os utilizam.
import { getFormattedTimestamp } from "@/lib/client/files.ts";

type PdfFile = Pick<File, "name" | "arrayBuffer">;
type PageRange = { pageInit: number; pageCount: number };
type Failure = { ok: false; error: string };
type ExtractedPages =
  | {
      ok: true;
      status: "extracted";
      bytes: Uint8Array;
      totalPages: number;
      extractedCount: number;
    }
  | { ok: true; status: "skipped"; totalPages: number };
type SplitResult =
  { ok: true; blob: Blob; filename: string; warnings: string[] } | Failure;

const PDF_EXTENSION = ".pdf";

// Valida os campos numéricos do intervalo de páginas.
export function validateRange({
  pageInit,
  pageCount,
}: {
  pageInit: string | number;
  pageCount: string | number;
}): { ok: true; value: PageRange } | Failure {
  const init = Number(pageInit);
  const count = Number(pageCount);

  if (String(pageInit).trim() === "" || !Number.isInteger(init) || init < 1) {
    return {
      ok: false,
      error:
        "Informe uma página inicial válida (número inteiro a partir de 1).",
    };
  }

  if (
    String(pageCount).trim() === "" ||
    !Number.isInteger(count) ||
    count < 1
  ) {
    return {
      ok: false,
      error:
        "Informe um número de páginas válido (número inteiro a partir de 1).",
    };
  }

  return { ok: true, value: { pageInit: init, pageCount: count } };
}

/** Nome do PDF gerado a partir do original. */
export function buildOutputName(
  fileName: string,
  pageInit: number,
  pageCount: number,
) {
  return `${pageCount}_pages_from_${pageInit}_${fileName}`;
}

// Nomes iguais no ZIP se sobrescreveriam, e o Windows não diferencia maiúsculas.
function getUniqueName(name: string, usedNames: Set<string>) {
  const base = name.slice(0, -PDF_EXTENSION.length);
  const extension = name.slice(-PDF_EXTENSION.length);
  let uniqueName = name;

  for (let copy = 2; usedNames.has(uniqueName.toLowerCase()); copy++) {
    uniqueName = `${base} (${copy})${extension}`;
  }

  usedNames.add(uniqueName.toLowerCase());
  return uniqueName;
}

const pluralizePages = (count: number) =>
  `${count} ${count === 1 ? "página" : "páginas"}`;

// Extrai um intervalo de páginas de um PDF. Se o documento tiver menos
// páginas que o pedido, extrai da página inicial até a última. Se o documento
// não chegar à página inicial, não há o que extrair e o arquivo é ignorado.
// `pageInit` é a primeira página (começa em 1); `pageCount`, a quantidade pedida.
export async function extractPages(
  file: PdfFile,
  pageInit: number,
  pageCount: number,
): Promise<ExtractedPages | Failure> {
  const { PDFDocument } = await import("pdf-lib");

  let source;
  try {
    source = await PDFDocument.load(await file.arrayBuffer());
  } catch {
    return {
      ok: false,
      error: `Não foi possível ler "${file.name}": o arquivo não é um PDF válido ou está protegido por senha.`,
    };
  }

  const totalPages = source.getPageCount();
  const startIndex = pageInit - 1;

  if (startIndex >= totalPages) {
    return { ok: true, status: "skipped", totalPages };
  }

  const endIndex = Math.min(startIndex + pageCount, totalPages);
  const extractedCount = endIndex - startIndex;
  const pageIndices = Array.from(
    { length: extractedCount },
    (_, offset) => startIndex + offset,
  );

  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, pageIndices);
  pages.forEach((page) => output.addPage(page));

  return {
    ok: true,
    status: "extracted",
    bytes: await output.save(),
    totalPages,
    extractedCount,
  };
}

/**
 * Texto do aviso de um arquivo que não tem páginas suficientes.
 * Retorna `null` quando o arquivo atendeu ao intervalo completo.
 */
function describeShortfall(
  file: PdfFile,
  result: ExtractedPages,
  pageInit: number,
  pageCount: number,
) {
  const total = pluralizePages(result.totalPages);

  if (result.status === "skipped") {
    return `"${file.name}" tem apenas ${total} e não chega à página ${pageInit}: foi ignorado.`;
  }

  if (result.extractedCount < pageCount) {
    const lastPage = pageInit + result.extractedCount - 1;
    const extracted =
      result.extractedCount === 1
        ? `foi extraída a página ${pageInit}`
        : `foram extraídas as páginas ${pageInit} a ${lastPage}`;
    return `"${file.name}" tem apenas ${total}: ${extracted}.`;
  }

  return null;
}

// Extrai o intervalo de cada arquivo. Com um único arquivo o resultado é um
// PDF; com vários, um ZIP com todos os PDFs extraídos. Arquivos com menos
// páginas que o pedido são extraídos até o fim (ou ignorados, se não chegam à
// página inicial) e listados em `warnings`.
export async function splitPdfFiles(
  files: PdfFile[],
  { pageInit, pageCount }: PageRange,
  now?: Date,
): Promise<SplitResult> {
  const outputs: { name: string; bytes: Uint8Array }[] = [];
  const usedNames = new Set<string>();
  const warnings: string[] = [];

  // Em sequência (e não em paralelo) para limitar o uso de memória com PDFs grandes.
  for (const file of files) {
    const result = await extractPages(file, pageInit, pageCount);
    if (!result.ok) {
      return result;
    }

    const warning = describeShortfall(file, result, pageInit, pageCount);
    if (warning) {
      warnings.push(warning);
    }

    if (result.status === "extracted") {
      outputs.push({
        name: getUniqueName(
          buildOutputName(file.name, pageInit, result.extractedCount),
          usedNames,
        ),
        bytes: result.bytes,
      });
    }
  }

  if (outputs.length === 0) {
    return {
      ok: false,
      error: `Nenhum dos arquivos tem a página ${pageInit}. Informe uma página inicial menor.`,
    };
  }

  if (outputs.length === 1) {
    const [{ name, bytes }] = outputs as [(typeof outputs)[number]];
    return {
      ok: true,
      // O `pdf-lib` nunca devolve memória compartilhada, que o `Blob` não aceita.
      blob: new Blob([bytes as Uint8Array<ArrayBuffer>], {
        type: "application/pdf",
      }),
      filename: name,
      warnings,
    };
  }

  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  outputs.forEach(({ name, bytes }) => zip.file(name, bytes));

  return {
    ok: true,
    blob: await zip.generateAsync({ type: "blob" }),
    filename: `${getFormattedTimestamp(now)}.zip`,
    warnings,
  };
}

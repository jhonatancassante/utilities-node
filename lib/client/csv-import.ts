// Leitura dos arquivos CSV importados pela administração (imóveis e valores
// venais): codificação, cabeçalho e quantidade de colunas.
import Papa from "papaparse";

export async function readCsvFile(file: File, encoding: string) {
  try {
    return new TextDecoder(encoding, { fatal: true }).decode(
      await file.arrayBuffer(),
    );
  } catch {
    throw new Error(
      `O arquivo não corresponde à codificação selecionada (${encoding}).`,
    );
  }
}

// Devolve uma lista de { rowNumber, values: { campo: texto } }.
// `fields`: { cabeçalho no arquivo: campo }.
export function parseCsvTable(
  source: string,
  {
    delimiter,
    fields,
    maxRecords,
  }: {
    delimiter?: string;
    fields: Record<string, string>;
    maxRecords: number;
  },
) {
  const { data: rows, errors } = Papa.parse<string[]>(
    source.replace(/^\uFEFF/, ""),
    {
      delimiter,
      skipEmptyLines: "greedy",
    },
  );
  if (errors.some((error) => error.type === "Quotes")) {
    throw new Error("O arquivo contém aspas não fechadas.");
  }
  if (rows.length < 2) {
    throw new Error(
      "O arquivo precisa conter cabeçalho e ao menos um registro.",
    );
  }
  if (rows.length - 1 > maxRecords) {
    throw new Error(
      `O limite por importação é de ${maxRecords.toLocaleString("pt-BR")} registros.`,
    );
  }

  const headers = rows[0]!.map((header) => header.trim().toLowerCase());
  const expected = Object.fromEntries(
    Object.entries(fields).map(([header, field]) => [
      header.toLowerCase(),
      field,
    ]),
  );
  const missing = Object.keys(expected).filter(
    (header) => !headers.includes(header),
  );
  const duplicates = headers.filter(
    (header, index) => headers.indexOf(header) !== index,
  );
  const unexpected = headers.filter(
    (header) => !Object.hasOwn(expected, header),
  );
  if (missing.length) {
    throw new Error(`Colunas ausentes: ${missing.join(", ")}.`);
  }
  if (duplicates.length) {
    throw new Error(
      `O cabeçalho contém colunas duplicadas: ${duplicates.join(", ")}.`,
    );
  }
  if (unexpected.length) {
    throw new Error(`Colunas não reconhecidas: ${unexpected.join(", ")}.`);
  }

  return rows.slice(1).map((row, index) => {
    const rowNumber = index + 2;
    if (row.length !== headers.length) {
      throw new Error(
        `Linha ${rowNumber}: quantidade de colunas diferente do cabeçalho.`,
      );
    }
    return {
      rowNumber,
      values: Object.fromEntries(
        headers.map((header, column) => [
          expected[header]!,
          row[column]!.trim(),
        ]),
      ),
    };
  });
}

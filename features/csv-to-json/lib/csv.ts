import Papa from "papaparse";

export type CsvRow = Record<string, unknown>;

// Interpreta o conteúdo CSV usando o delimitador informado ou a detecção
// automática do Papa Parse.
export function parseCsv(content: string, delimiter = "auto") {
  const headerOccurrences = new Map<string, number>();
  const usedHeaders = new Set<string>();

  const result = Papa.parse<CsvRow>(content, {
    header: true,
    skipEmptyLines: true,
    delimiter: delimiter === "auto" ? "" : delimiter,
    transformHeader(header) {
      const occurrence = (headerOccurrences.get(header) ?? 0) + 1;
      headerOccurrences.set(header, occurrence);

      if (occurrence === 1 && !usedHeaders.has(header)) {
        usedHeaders.add(header);
        return header;
      }

      let suffix = Math.max(occurrence, 2);
      let uniqueHeader = `${header} (${suffix})`;

      while (usedHeaders.has(uniqueHeader)) {
        suffix += 1;
        uniqueHeader = `${header} (${suffix})`;
      }

      usedHeaders.add(uniqueHeader);
      return uniqueHeader;
    },
  });

  const fields = result.meta?.fields ?? [];
  const longRowCount = result.data.filter((row) => row.__parsed_extra).length;
  let error = "";

  if (result.errors.some(({ type }) => type === "Quotes")) {
    error =
      "Há aspas sem par no arquivo, e algumas linhas podem ter saído juntas. Confira o resultado.";
  } else if (longRowCount) {
    error = `Linhas com mais valores do que o cabeçalho: ${longRowCount}. Os valores a mais ficaram de fora.`;
  }

  return {
    data: result.data,
    fields,
    error,
  };
}

// Converte os registros mantendo somente as colunas selecionadas.
export function createJson(data: CsvRow[], fields: string[]) {
  if (!data.length || !fields.length) {
    return "";
  }

  const filteredData = data.map((row) => {
    const filteredRow: CsvRow = {};

    fields.forEach((field) => {
      const value = row[field];
      filteredRow[field] =
        typeof value === "string" ? value.trim() : (value ?? "");
    });

    return filteredRow;
  });

  return JSON.stringify(filteredData, null, 4);
}

import Papa from "papaparse";

export type JsonRow = Record<string, unknown>;

// Lê o JSON sem arredondar números inteiros grandes: os que não cabem com
// exatidão em um número do JavaScript, como ids de 20 dígitos, viram texto.
export function parseJson(content: string): unknown {
  // Navegadores antigos não informam `source` e mantêm o número arredondado.
  return JSON.parse(
    content,
    (key: string, value: unknown, context?: { source?: string }) =>
      Number.isInteger(value) && !Number.isSafeInteger(value)
        ? (context?.source ?? value)
        : value,
  );
}

// Normaliza o JSON para uma lista de registros que possam ser tabulados.
// Arrays de objetos representam registros; valores simples e arrays aninhados
// são colocados na coluna "value". Um objeto com uma única propriedade array
// utiliza o conteúdo dessa propriedade como origem dos registros.
export function normalizeToRows(parsed: unknown): JsonRow[] | null {
  if (Array.isArray(parsed)) {
    return parsed.map((item) =>
      item && typeof item === "object" && !Array.isArray(item)
        ? item
        : { value: item },
    );
  }

  if (parsed && typeof parsed === "object") {
    const arrayProperties = Object.keys(parsed).filter((key) =>
      Array.isArray((parsed as JsonRow)[key]),
    );

    if (arrayProperties.length === 1) {
      return normalizeToRows((parsed as JsonRow)[arrayProperties[0]!]);
    }

    return [parsed as JsonRow];
  }

  return null;
}

// Coleta as propriedades na ordem em que aparecem pela primeira vez.
export function collectOrderedFields(rows: JsonRow[]) {
  const fields: string[] = [];
  const seen = new Set<string>();

  rows.forEach((row) => {
    Object.keys(row).forEach((key) => {
      if (!seen.has(key)) {
        seen.add(key);
        fields.push(key);
      }
    });
  });

  return fields;
}

// Converte valores de células para texto. Objetos e arrays são serializados
// como JSON; valores nulos ou ausentes geram células vazias.
export function cellToText(value: unknown) {
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

// Gera CSV somente com as colunas selecionadas.
export function createCsv(rows: JsonRow[], fields: string[], delimiter = ";") {
  if (!rows.length || !fields.length) {
    return "";
  }

  const rowsAsText = rows.map((row) =>
    Object.fromEntries(fields.map((field) => [field, cellToText(row[field])])),
  );

  return Papa.unparse(rowsAsText, {
    delimiter,
    columns: fields,
    header: true,
  });
}

// Codifica texto em ISO-8859-1, substituindo caracteres não representáveis
// por "?".
export function stringToLatin1Bytes(value: string) {
  const characters = Array.from(value);
  const bytes = new Uint8Array(characters.length);

  characters.forEach((character, index) => {
    const codePoint = character.codePointAt(0)!;
    bytes[index] = codePoint <= 0xff ? codePoint : 0x3f;
  });

  return bytes;
}

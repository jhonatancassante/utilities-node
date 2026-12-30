"use client";

import { useMemo, useRef, useState } from "react";
import { Download, Trash2 } from "lucide-react";

import ColumnsPicker from "@/components/ColumnsPicker";
import ErrorAlert from "@/components/ErrorAlert";
import { Button } from "@/components/ui/button";
import FileDropzone from "@/components/FileDropzone";
import FileList from "@/components/FileList";
import FilterSelect from "@/components/FilterSelect";
import HelpToggle from "@/components/HelpToggle";
import TextOutput from "@/components/TextOutput";
import ToolActions from "@/components/ToolActions";
import useLatestRequest from "@/hooks/use-latest-request.ts";
import {
  downloadBlob,
  getFormattedTimestamp,
  hasFileExtension,
  readTextFile,
} from "@/lib/client/files.ts";
import {
  collectOrderedFields,
  createCsv,
  normalizeToRows,
  parseJson,
  stringToLatin1Bytes,
  type JsonRow,
} from "@/features/json-to-csv/lib/json.ts";

const DELIMITERS = [
  { value: ";", label: "Ponto e vírgula ( ; )" },
  { value: ",", label: "Vírgula ( , )" },
  { value: "\t", label: "Tabulação" },
];
const ENCODINGS = [
  {
    value: "utf8-bom",
    label: "UTF-8 com BOM (recomendado para abrir no Excel)",
  },
  { value: "utf8", label: "UTF-8" },
  { value: "latin1", label: "ISO-8859-1 / Latin1" },
];
const DEFAULT_LABEL = "Clique ou arraste o arquivo JSON aqui";

function JsonToCsv() {
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<JsonRow[]>([]);
  const [delimiter, setDelimiter] = useState(";");
  const [encoding, setEncoding] = useState("utf8-bom");
  const [selectedFields, setSelectedFields] = useState<string[] | null>(null);
  const [fileError, setFileError] = useState("");
  const startReading = useLatestRequest();

  const fields = useMemo(() => collectOrderedFields(parsedRows), [parsedRows]);

  const activeFields = fields.filter(
    (field) => selectedFields === null || selectedFields.includes(field),
  );

  const generatedCsv = useMemo(
    () => createCsv(parsedRows, activeFields, delimiter),
    [parsedRows, activeFields, delimiter],
  );

  function handleFiles(files: File[]) {
    const file = files[0]!;

    if (!hasFileExtension(file, ".json")) {
      setFileError("Selecione apenas arquivos com a extensão .json.");
      return;
    }

    setCurrentFile(file);
    setParsedRows([]);
    setSelectedFields(null);
    setFileError("");

    const isLatest = startReading();
    readTextFile(file).then(
      (text) => {
        if (!isLatest()) {
          return;
        }

        const content = text.replace(/^\uFEFF/, "");
        let parsed: unknown;

        try {
          parsed = parseJson(content);
        } catch (error) {
          setFileError(
            "O arquivo não contém um JSON válido: " + (error as Error).message,
          );
          return;
        }

        const rows = normalizeToRows(parsed);

        if (!rows || !rows.length) {
          setFileError(
            "Não foi possível encontrar dados tabuláveis neste JSON.",
          );
          return;
        }

        if (!collectOrderedFields(rows).length) {
          setFileError(
            "O JSON não contém propriedades que possam ser convertidas em colunas.",
          );
          return;
        }

        setParsedRows(rows);
        setSelectedFields(null);
      },
      () => {
        if (isLatest()) {
          setFileError("Não foi possível ler o arquivo. Tente novamente.");
        }
      },
    );
  }

  function handleDownload() {
    if (!generatedCsv) {
      return;
    }

    let blob: Blob;

    if (encoding === "latin1") {
      blob = new Blob([stringToLatin1Bytes(generatedCsv)], {
        type: "text/csv;charset=iso-8859-1;",
      });
    } else {
      const content =
        encoding === "utf8-bom" ? "\uFEFF" + generatedCsv : generatedCsv;

      blob = new Blob([content], {
        type: "text/csv;charset=utf-8;",
      });
    }

    downloadBlob(blob, `${getFormattedTimestamp()}.csv`);
  }

  function handleClear() {
    startReading();
    setCurrentFile(null);
    setParsedRows([]);
    setDelimiter(";");
    setEncoding("utf8-bom");
    setSelectedFields(null);
    setFileError("");
    dropzoneRef.current?.focus();
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> envie um arquivo JSON contendo uma lista
        de objetos ou um único objeto. Escolha quais campos serão convertidos em
        colunas, o delimitador e a codificação de saída. O CSV é gerado
        automaticamente e pode ser copiado ou baixado. Valores que forem objetos
        ou listas são convertidos em texto na célula. Todo o processamento
        acontece no navegador; o arquivo não é enviado a um servidor.
      </HelpToggle>

      <FileDropzone
        ref={dropzoneRef}
        label={DEFAULT_LABEL}
        ariaLabel="Clique ou arraste um arquivo JSON para enviar"
        accept=".json,application/json"
        onFiles={handleFiles}
      />
      <FileList files={currentFile ? [currentFile] : []} />

      {fileError && <ErrorAlert className="mt-4">{fileError}</ErrorAlert>}

      {parsedRows.length > 0 && (
        <>
          <section
            className="mt-6 grid gap-6 border-t pt-6"
            aria-label="Configurações do CSV"
          >
            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
              <FilterSelect
                label="Delimitador de saída"
                options={DELIMITERS}
                value={delimiter}
                onChange={setDelimiter}
              />
              <FilterSelect
                label="Codificação de saída"
                options={ENCODINGS}
                value={encoding}
                onChange={setEncoding}
              />
            </div>

            <ColumnsPicker
              title="Colunas a incluir no CSV"
              fields={fields}
              selected={activeFields}
              onChange={setSelectedFields}
            />
          </section>

          <TextOutput
            title="Resultado do CSV"
            format="CSV"
            text={generatedCsv}
            emptyMessage="Selecione ao menos uma coluna para gerar o CSV."
            onCopyError={setFileError}
          />
        </>
      )}

      {currentFile && (
        <ToolActions>
          {generatedCsv && (
            <Button onClick={handleDownload}>
              <Download />
              Baixar CSV
            </Button>
          )}
          <Button variant="destructive" onClick={handleClear}>
            <Trash2 />
            Limpar
          </Button>
        </ToolActions>
      )}
    </div>
  );
}

export default JsonToCsv;

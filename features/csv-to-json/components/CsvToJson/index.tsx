"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "cn";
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
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import useLatestRequest from "@/hooks/use-latest-request.ts";
import {
  downloadBlob,
  getFormattedTimestamp,
  hasFileExtension,
  readTextFile,
} from "@/lib/client/files.ts";
import {
  createJson,
  parseCsv,
  type CsvRow,
} from "@/features/csv-to-json/lib/csv.ts";

const ENCODINGS = [
  {
    value: "ISO-8859-1",
    label: "ISO-8859-1 / Latin1 (padrão em exportações de sistemas municipais)",
  },
  { value: "UTF-8", label: "UTF-8" },
];
const DELIMITERS = [
  { value: "auto", label: "Detectar automaticamente" },
  { value: ";", label: "Ponto e vírgula ( ; )" },
  { value: ",", label: "Vírgula ( , )" },
  { value: "\t", label: "Tabulação" },
];
const DEFAULT_LABEL = "Clique ou arraste o arquivo CSV aqui";
const MAX_PREVIEW_LINES = 15;
const MAX_LINE_PREVIEW_CHARS = 140;

function getPreviewLines(lines: string[]) {
  return lines.slice(0, MAX_PREVIEW_LINES).map((line, index) => ({
    index,
    text:
      line.length > MAX_LINE_PREVIEW_CHARS
        ? `${line.slice(0, MAX_LINE_PREVIEW_CHARS)}…`
        : line || "(linha em branco)",
  }));
}

function CsvToJson() {
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [rawLines, setRawLines] = useState<string[]>([]);
  const [headerLineIndex, setHeaderLineIndex] = useState(0);
  const [encoding, setEncoding] = useState("ISO-8859-1");
  const [delimiter, setDelimiter] = useState("auto");
  const [selectedFields, setSelectedFields] = useState<string[] | null>(null);
  const [fileError, setFileError] = useState("");
  const startReading = useLatestRequest();

  const parsed = useMemo((): {
    data: CsvRow[];
    fields: string[];
    error: string;
  } => {
    if (!rawLines.length) {
      return { data: [], fields: [], error: "" };
    }

    return parseCsv(rawLines.slice(headerLineIndex).join("\n"), delimiter);
  }, [rawLines, headerLineIndex, delimiter]);

  const activeFields = parsed.fields.filter(
    (field) => selectedFields === null || selectedFields.includes(field),
  );

  const generatedJson = useMemo(
    () => createJson(parsed.data, activeFields),
    [parsed.data, activeFields],
  );

  const previewLines = useMemo(() => getPreviewLines(rawLines), [rawLines]);

  const outputMessage = !parsed.fields.length
    ? "Não foi possível identificar colunas nesta linha. Escolha outra linha de cabeçalho."
    : !parsed.data.length
      ? "O cabeçalho foi identificado, mas não há registros para converter."
      : !activeFields.length
        ? "Selecione ao menos uma coluna para gerar o JSON."
        : generatedJson;

  const displayedError =
    fileError ||
    parsed.error ||
    (!parsed.fields.length && rawLines.length
      ? "Não foi possível identificar colunas nesta linha. Escolha outra linha de cabeçalho."
      : "");

  function handleFiles(files: File[]) {
    const file = files[0]!;

    if (!hasFileExtension(file, ".csv")) {
      setFileError("Selecione apenas arquivos com a extensão .csv.");
      return;
    }

    setCurrentFile(file);
    setRawLines([]);
    setHeaderLineIndex(0);
    setSelectedFields(null);
    loadFile(file, encoding);
  }

  function loadFile(file: File | null, selectedEncoding: string) {
    if (!file) {
      return;
    }

    setFileError("");
    const isLatest = startReading();
    readTextFile(file, selectedEncoding).then(
      (content) => {
        if (!isLatest()) {
          return;
        }

        const lines = content.split(/\r?\n/);

        while (lines.length && lines[lines.length - 1]!.trim() === "") {
          lines.pop();
        }

        if (!lines.length) {
          setRawLines([]);
          setFileError("O arquivo selecionado está vazio.");
          return;
        }

        setRawLines(lines);
        setHeaderLineIndex(0);
        setSelectedFields(null);
      },
      () => {
        if (isLatest()) {
          setFileError("Não foi possível ler o arquivo. Tente novamente.");
        }
      },
    );
  }

  function handleEncodingChange(nextEncoding: string) {
    setEncoding(nextEncoding);
    loadFile(currentFile, nextEncoding);
  }

  function handleDelimiterChange(nextDelimiter: string) {
    setDelimiter(nextDelimiter);
    setSelectedFields(null);
  }

  function handleHeaderChange(index: number) {
    setHeaderLineIndex(index);
    setSelectedFields(null);
  }

  function handleDownload() {
    if (!generatedJson) {
      return;
    }

    const blob = new Blob([generatedJson], {
      type: "application/json;charset=utf-8",
    });

    downloadBlob(blob, `${getFormattedTimestamp()}.json`);
  }

  function handleClear() {
    startReading();
    setCurrentFile(null);
    setRawLines([]);
    setHeaderLineIndex(0);
    setDelimiter("auto");
    setEncoding("ISO-8859-1");
    setSelectedFields(null);
    setFileError("");
    dropzoneRef.current?.focus();
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> envie um arquivo CSV e ajuste, se
        necessário, a codificação e o delimitador. Escolha a linha que contém os
        nomes das colunas e marque quais delas deseja incluir. O JSON é gerado
        automaticamente e pode ser copiado ou baixado. Todo o processamento
        acontece no navegador; o arquivo não é enviado a um servidor.
      </HelpToggle>

      <FileDropzone
        ref={dropzoneRef}
        label={DEFAULT_LABEL}
        ariaLabel="Clique ou arraste um arquivo CSV para enviar"
        accept=".csv,text/csv"
        onFiles={handleFiles}
      />
      <FileList files={currentFile ? [currentFile] : []} />

      {displayedError && (
        <ErrorAlert className="mt-4">{displayedError}</ErrorAlert>
      )}

      {rawLines.length > 0 && (
        <>
          <section
            className="mt-6 grid gap-6 border-t pt-6"
            aria-label="Configurações do CSV"
          >
            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
              <FilterSelect
                label="Codificação do arquivo"
                options={ENCODINGS}
                value={encoding}
                onChange={handleEncodingChange}
              />
              <FilterSelect
                label="Delimitador"
                options={DELIMITERS}
                value={delimiter}
                onChange={handleDelimiterChange}
              />
            </div>

            <FieldSet className="gap-0">
              <FieldLegend variant="label" className="font-semibold">
                Selecione a linha de cabeçalho
              </FieldLegend>
              <FieldDescription className="mb-3">
                Escolha a linha que contém os nomes das colunas. Use esta opção
                quando o arquivo tiver títulos ou informações antes dos dados.
              </FieldDescription>
              <RadioGroup
                aria-label="Linha de cabeçalho"
                className="max-h-55 gap-0 overflow-y-auto rounded-lg border"
                value={headerLineIndex}
                onValueChange={handleHeaderChange}
              >
                {previewLines.map(({ index, text }) => (
                  <label
                    key={index}
                    className={cn(
                      "relative flex cursor-pointer items-start gap-2 border-b px-3 py-2 text-xs leading-normal outline-ring transition-colors last:border-b-0 hover:bg-accent has-focus-visible:outline-2 has-focus-visible:-outline-offset-2",
                      headerLineIndex === index &&
                        "bg-accent font-semibold text-primary shadow-[inset_3px_0_var(--primary)]",
                    )}
                  >
                    {/* A linha marcada já mostra a escolha: a bolinha fica só
                        para o teclado e o leitor de tela. */}
                    <RadioGroupItem
                      value={index}
                      className="absolute opacity-0"
                    />
                    <span
                      className={cn(
                        "w-4 shrink-0 text-right font-mono",
                        headerLineIndex !== index && "text-muted-foreground",
                      )}
                    >
                      {index + 1}
                    </span>
                    <span
                      className="font-mono text-muted-foreground"
                      aria-hidden="true"
                    >
                      —
                    </span>
                    <span className="min-w-0 font-mono wrap-anywhere">
                      {text}
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </FieldSet>

            <ColumnsPicker
              title="Colunas a incluir no JSON"
              fields={parsed.fields}
              selected={activeFields}
              onChange={setSelectedFields}
            />
          </section>

          <TextOutput
            title="Resultado do JSON"
            format="JSON"
            text={generatedJson}
            emptyMessage={outputMessage}
            onCopyError={setFileError}
          />
        </>
      )}

      {currentFile && (
        <ToolActions>
          {generatedJson && (
            <Button onClick={handleDownload}>
              <Download />
              Baixar JSON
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

export default CsvToJson;

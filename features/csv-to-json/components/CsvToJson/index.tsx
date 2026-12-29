"use client";

import { useMemo, useState } from "react";
import Button from "@/components/Button";
import FileDropzone from "@/components/FileDropzone";
import HelpToggle from "@/components/HelpToggle";
import StatusMessage from "@/components/StatusMessage";
import {
  downloadBlob,
  getFormattedTimestamp,
  hasFileExtension,
  readTextFile,
} from "@/lib/client/files.ts";
import shared from "@/styles/shared.module.css";
import {
  createJson,
  parseCsv,
  type CsvRow,
} from "@/features/csv-to-json/lib/csv.ts";
import useTransientFlag from "@/hooks/use-transient-flag.ts";
import converter from "@/styles/converter.module.css";
import styles from "./index.module.css";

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
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [rawLines, setRawLines] = useState<string[]>([]);
  const [headerLineIndex, setHeaderLineIndex] = useState(0);
  const [encoding, setEncoding] = useState("ISO-8859-1");
  const [delimiter, setDelimiter] = useState("auto");
  const [selectedFields, setSelectedFields] = useState<string[] | null>(null);
  const [fileError, setFileError] = useState("");
  const [isCopied, setIsCopied] = useTransientFlag();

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
    setFileError("");
    setRawLines([]);
    setHeaderLineIndex(0);
    setSelectedFields(null);
    loadFile(file, encoding);
  }

  function loadFile(file: File | null, selectedEncoding: string) {
    if (!file) {
      return;
    }

    readTextFile(file, selectedEncoding).then(
      (content) => {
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
        setFileError("");
      },
      () => {
        setFileError("Não foi possível ler o arquivo. Tente novamente.");
      },
    );
  }

  function handleEncodingChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextEncoding = event.target.value;
    setEncoding(nextEncoding);
    loadFile(currentFile, nextEncoding);
  }

  function handleDelimiterChange(event: React.ChangeEvent<HTMLSelectElement>) {
    setDelimiter(event.target.value);
    setSelectedFields(null);
  }

  function handleHeaderChange(event: React.ChangeEvent<HTMLInputElement>) {
    setHeaderLineIndex(Number(event.target.value));
    setSelectedFields(null);
  }

  function handleColumnChange(field: string, checked: boolean) {
    setSelectedFields((current) => {
      const fields = current === null ? parsed.fields : current;

      return checked
        ? [...fields, field]
        : fields.filter((selectedField) => selectedField !== field);
    });
  }

  function handleSelectAll() {
    setSelectedFields(parsed.fields);
  }

  function handleSelectNone() {
    setSelectedFields([]);
  }

  async function handleCopy() {
    if (!generatedJson) {
      return;
    }

    try {
      await navigator.clipboard.writeText(generatedJson);
      setIsCopied(true);
      setFileError("");
    } catch {
      setFileError(
        "Não foi possível copiar o JSON automaticamente. Verifique as permissões do navegador.",
      );
    }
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
    setCurrentFile(null);
    setRawLines([]);
    setHeaderLineIndex(0);
    setDelimiter("auto");
    setEncoding("ISO-8859-1");
    setSelectedFields(null);
    setFileError("");
    setIsCopied(false);
  }

  return (
    <div className={converter.converter}>
      <HelpToggle>
        <strong>Como funciona:</strong> envie um arquivo CSV e ajuste, se
        necessário, a codificação e o delimitador. Escolha a linha que contém os
        nomes das colunas e marque quais delas deseja incluir. O JSON é gerado
        automaticamente e pode ser copiado ou baixado. Todo o processamento
        acontece no navegador; o arquivo não é enviado a um servidor.
      </HelpToggle>

      <FileDropzone
        label={currentFile ? currentFile.name : DEFAULT_LABEL}
        ariaLabel="Clique ou arraste um arquivo CSV para enviar"
        accept=".csv,text/csv"
        onFiles={handleFiles}
      />

      {displayedError && (
        <StatusMessage type="inline-error">{displayedError}</StatusMessage>
      )}

      {rawLines.length > 0 && (
        <section
          className={converter.configPanel}
          aria-label="Configurações do CSV"
        >
          <div className={converter.settingsRow}>
            <div className={converter.settingField}>
              <label htmlFor="csv-encoding" className={shared.label}>
                Codificação do arquivo
              </label>
              <select
                id="csv-encoding"
                className={shared.input}
                value={encoding}
                onChange={handleEncodingChange}
              >
                <option value="ISO-8859-1">
                  ISO-8859-1 / Latin1 (padrão em exportações de sistemas
                  municipais)
                </option>
                <option value="UTF-8">UTF-8</option>
              </select>
            </div>

            <div className={converter.settingField}>
              <label htmlFor="csv-delimiter" className={shared.label}>
                Delimitador
              </label>
              <select
                id="csv-delimiter"
                className={shared.input}
                value={delimiter}
                onChange={handleDelimiterChange}
              >
                <option value="auto">Detectar automaticamente</option>
                <option value=";">Ponto e vírgula ( ; )</option>
                <option value=",">Vírgula ( , )</option>
                <option value={"\t"}>Tabulação</option>
              </select>
            </div>
          </div>

          <div className={converter.settingBlock}>
            <h2 className={converter.sectionTitle}>
              Selecione a linha de cabeçalho
            </h2>
            <p className={styles.settingHint}>
              Escolha a linha que contém os nomes das colunas. Use esta opção
              quando o arquivo tiver títulos ou informações antes dos dados.
            </p>

            <div className={styles.headerLineList}>
              {previewLines.map(({ index, text }) => (
                <label
                  key={index}
                  className={`${styles.headerLineItem} ${headerLineIndex === index ? styles.selected : ""}`}
                >
                  <input
                    type="radio"
                    name="csv-header-line"
                    value={index}
                    checked={headerLineIndex === index}
                    onChange={handleHeaderChange}
                  />
                  <span className={styles.lineNumber}>{index + 1}</span>
                  <span className={styles.lineText}>{text}</span>
                </label>
              ))}
            </div>
          </div>

          <div className={converter.settingBlock}>
            <div className={converter.columnsHeader}>
              <h2 className={converter.sectionTitle}>
                Colunas a incluir no JSON
              </h2>
              <div className={converter.selectGroup}>
                <button
                  type="button"
                  className={converter.linkButton}
                  onClick={handleSelectAll}
                  disabled={!parsed.fields.length}
                >
                  Selecionar todas
                </button>
                <button
                  type="button"
                  className={converter.linkButton}
                  onClick={handleSelectNone}
                  disabled={!parsed.fields.length}
                >
                  Limpar seleção
                </button>
              </div>
            </div>

            {parsed.fields.length > 0 ? (
              <div className={converter.columnsGrid}>
                {parsed.fields.map((field, index) => {
                  const label =
                    field && field.trim() ? field : `(coluna ${index + 1})`;
                  const id = `csv-column-${index}`;

                  return (
                    <div key={id} className={converter.columnItem}>
                      <input
                        id={id}
                        type="checkbox"
                        checked={activeFields.includes(field)}
                        onChange={(event) =>
                          handleColumnChange(field, event.target.checked)
                        }
                      />
                      <label htmlFor={id}>{label}</label>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className={styles.settingHint}>
                Nenhuma coluna identificada nesta linha de cabeçalho.
              </p>
            )}
          </div>
        </section>
      )}

      {rawLines.length > 0 && (
        <section
          className={converter.outputContainer}
          aria-labelledby="json-title"
        >
          <div className={converter.outputHeader}>
            <h2 id="json-title" className={converter.sectionTitle}>
              Resultado do JSON
            </h2>
            {generatedJson && (
              <button
                type="button"
                className={`${converter.copyButton} ${isCopied ? converter.copied : ""}`}
                onClick={handleCopy}
                aria-label="Copiar código JSON"
                title="Copiar código"
              >
                <i
                  className={`fas ${isCopied ? "fa-check" : "fa-copy"}`}
                  aria-hidden="true"
                ></i>
                {isCopied ? "Copiado!" : "Copiar"}
              </button>
            )}
          </div>
          <pre className={converter.output}>
            <code>{outputMessage}</code>
          </pre>
        </section>
      )}

      {generatedJson && (
        <div className={converter.actions}>
          <Button icon="fa-download" onClick={handleDownload}>
            Baixar JSON
          </Button>
          <Button variant="danger" icon="fa-trash-alt" onClick={handleClear}>
            Limpar
          </Button>
        </div>
      )}

      {currentFile && !generatedJson && (
        <div className={converter.actions}>
          <Button variant="danger" icon="fa-trash-alt" onClick={handleClear}>
            Limpar
          </Button>
        </div>
      )}
    </div>
  );
}

export default CsvToJson;

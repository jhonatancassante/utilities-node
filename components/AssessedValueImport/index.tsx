"use client";

import { useMemo, useState } from "react";

import Button from "@/components/Button";
import DataTable from "@/components/DataTable";
import FileDropzone from "@/components/FileDropzone";
import useSortableData from "@/hooks/use-sortable-data.ts";
import requestAPI, { type AssessedValueItem } from "@/lib/client/api.ts";
import { ASSESSED_VALUE_COLUMNS } from "@/lib/client/assessed-value-columns.ts";
import {
  CSV_FIELDS,
  parseAssessedValuesCsv,
} from "@/lib/client/assessed-value-csv.ts";
import { readCsvFile } from "@/lib/client/csv-import.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import { downloadBlob } from "@/lib/client/files.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

const PREVIEW_COLUMNS = ASSESSED_VALUE_COLUMNS.filter(({ key }) =>
  ["year", "decree", "cleaning", "garbage", "rural"].includes(key),
);

type AssessedValueImportProps = {
  onFeedback: (feedback: Feedback | null) => void;
  onImported: () => Promise<void>;
};

// Leitura, conferência e gravação de uma planilha CSV de valores venais.
function AssessedValueImport({
  onFeedback,
  onImported,
}: AssessedValueImportProps) {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [encoding, setEncoding] = useState("UTF-8");
  const [delimiter, setDelimiter] = useState(";");
  const [preview, setPreview] = useState<{
    records: ReturnType<typeof parseAssessedValuesCsv>;
    fileName: string;
  } | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const previewSample = useMemo(
    () => preview?.records.slice(0, 5) ?? [],
    [preview],
  );
  const previewSort = useSortableData(previewSample);

  function handleDownloadTemplate() {
    downloadBlob(
      new Blob(["\uFEFF" + CSV_FIELDS.join(";") + "\r\n"], {
        type: "text/csv;charset=utf-8",
      }),
      "modelo-valores-venais.csv",
    );
  }

  async function handleReadCsv() {
    try {
      const records = parseAssessedValuesCsv(
        await readCsvFile(csvFile!, encoding),
        delimiter,
      );
      setPreview({ records, fileName: csvFile!.name });
      onFeedback({
        type: "success",
        message:
          records.length +
          " registro(s) lido(s) e validados. Confira a prévia antes de importar.",
      });
    } catch (parseError) {
      setPreview(null);
      onFeedback({ type: "error", message: (parseError as Error).message });
    }
  }

  async function handleImport() {
    if (!preview || !preview.records.length) {
      return;
    }
    setIsImporting(true);
    onFeedback(null);
    try {
      const importedCount = preview.records.length;
      await requestAPI("/api/v1/admin/assessed-values/bulk", {
        method: "POST",
        body: JSON.stringify({ records: preview.records }),
      });
      setPreview(null);
      setCsvFile(null);
      await onImported();
      onFeedback({
        type: "success",
        message: importedCount + " registro(s) importado(s) com sucesso.",
      });
    } catch (requestError) {
      onFeedback(feedbackFromError(requestError));
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <section className={styles.importSection}>
      <div className={styles.sectionTitle}>
        <div>
          <h2>Importar arquivo CSV</h2>
          <p>
            Leia, valide e confira os registros antes de gravá-los no banco.
          </p>
        </div>
        <i className="fas fa-file-csv" aria-hidden="true"></i>
      </div>
      <div className={styles.importControls}>
        <div className={styles.fileField}>
          <span className={shared.label}>Arquivo CSV</span>
          <FileDropzone
            label="Arraste um arquivo CSV ou clique para selecionar"
            accept=".csv,text/csv"
            onFiles={(files) => {
              const file = files[0];
              if (!file) {
                return;
              }
              if (!file.name.toLowerCase().endsWith(".csv")) {
                onFeedback({
                  type: "error",
                  message: "Selecione um arquivo com extensão .csv.",
                });
                return;
              }
              setCsvFile(file);
              setPreview(null);
              onFeedback(null);
            }}
          />
          {csvFile && (
            <div className={styles.selectedFile}>
              <span>{csvFile.name}</span>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCsvFile(null);
                  setPreview(null);
                  onFeedback(null);
                }}
              >
                Limpar arquivo
              </Button>
            </div>
          )}
        </div>
        <label>
          <span className={shared.label}>Codificação</span>
          <select
            className={shared.input}
            value={encoding}
            onChange={(event) => {
              setEncoding(event.target.value);
              setPreview(null);
            }}
          >
            <option value="UTF-8">UTF-8</option>
            <option value="windows-1252">Windows-1252</option>
            <option value="ISO-8859-1">ISO-8859-1</option>
          </select>
        </label>
        <label>
          <span className={shared.label}>Delimitador</span>
          <select
            className={shared.input}
            value={delimiter}
            onChange={(event) => {
              setDelimiter(event.target.value);
              setPreview(null);
            }}
          >
            <option value=";">Ponto e vírgula (;)</option>
            <option value=",">Vírgula (,)</option>
            <option value={"\t"}>Tabulação</option>
            <option value="|">Barra vertical (|)</option>
          </select>
        </label>
      </div>
      <div className={styles.importActions}>
        <Button
          type="button"
          variant="outline"
          icon="fa-download"
          onClick={handleDownloadTemplate}
          disabled={isImporting}
        >
          Baixar modelo CSV
        </Button>
        <Button
          type="button"
          variant="outline"
          icon="fa-eye"
          onClick={handleReadCsv}
          disabled={!csvFile || isImporting}
        >
          Ler e validar CSV
        </Button>
        {preview && (
          <Button
            type="button"
            icon="fa-file-import"
            onClick={handleImport}
            disabled={isImporting}
          >
            {isImporting
              ? "Importando..."
              : "Importar " + preview.records.length + " registro(s)"}
          </Button>
        )}
      </div>
      {preview && (
        <div className={styles.preview}>
          <div className={styles.previewHeading}>
            <strong>Prévia: {preview.fileName}</strong>
            <span>{preview.records.length} registro(s) validados</span>
          </div>
          <p>
            Os dados abaixo são uma amostra. Todos os registros foram validados
            antes da importação.
          </p>
          <DataTable
            // Linhas do CSV, ainda sem `id` nem datas: a prévia só mostra os valores.
            records={previewSort.sortedRecords as AssessedValueItem[]}
            columns={PREVIEW_COLUMNS}
            getRowKey={(record, index) => String(record.id ?? index)}
            sort={previewSort}
            caption="Prévia dos valores venais do arquivo CSV"
          />
          {preview.records.length > 5 && (
            <small>
              Exibindo os primeiros 5 registros de {preview.records.length}.
            </small>
          )}
        </div>
      )}
    </section>
  );
}

export default AssessedValueImport;

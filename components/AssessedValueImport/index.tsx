"use client";

import { useRef, useState } from "react";
import { Download, Eye, FileInput } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import CsvFileFields, { NO_CSV_FILE } from "@/components/CsvFileFields";
import DataTable from "@/components/DataTable";
import ErrorAlert from "@/components/ErrorAlert";
import { Button } from "@/components/ui/button";
import requestAPI from "@/lib/client/api.ts";
import {
  getAssessedValueColumns,
  type AssessedValueRow,
} from "@/lib/client/assessed-value-columns.ts";
import {
  CSV_FIELDS,
  parseAssessedValuesCsv,
} from "@/lib/client/assessed-value-csv.ts";
import { readCsvFile } from "@/lib/client/csv-import.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";
import { downloadBlob } from "@/lib/client/files.ts";

const PREVIEW_SIZE = 5;
const previewColumns = getAssessedValueColumns([
  "cleaning",
  "garbage",
  "rural",
]);

function downloadTemplate() {
  downloadBlob(
    new Blob(["\uFEFF" + CSV_FIELDS.join(";") + "\r\n"], {
      type: "text/csv;charset=utf-8",
    }),
    "modelo-valores-venais.csv",
  );
}

// Leitura, conferência e gravação de uma planilha CSV de valores venais.
function AssessedValueImport({ onImported }: { onImported: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [csvFile, setCsvFile] = useState(NO_CSV_FILE);
  const [preview, setPreview] = useState<{
    records: ReturnType<typeof parseAssessedValuesCsv>;
    sample: AssessedValueRow[];
  } | null>(null);
  const [error, setError] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  async function handleRead() {
    setError("");
    try {
      const records = parseAssessedValuesCsv(
        await readCsvFile(csvFile.file!, csvFile.encoding),
        csvFile.delimiter,
      );
      setPreview({
        records,
        // A leitura garante todas as colunas da planilha.
        sample: records.slice(0, PREVIEW_SIZE) as AssessedValueRow[],
      });
      showSuccess(
        `${records.length} registro(s) lido(s) e validados. Confira a prévia antes de importar.`,
      );
    } catch (parseError) {
      setPreview(null);
      setError((parseError as Error).message);
    }
  }

  async function handleImport() {
    const { records } = preview!;
    setIsImporting(true);
    try {
      await requestAPI("/api/v1/admin/assessed-values/bulk", {
        method: "POST",
        body: JSON.stringify({ records }),
      });
      showSuccess(`${records.length} registro(s) importado(s) com sucesso.`);
      setPreview(null);
      setCsvFile({ ...csvFile, file: null });
      // O botão some com a prévia: sem isto, o foco voltaria ao começo da página.
      headingRef.current?.focus({ preventScroll: true });
      onImported();
    } catch (requestError) {
      showError(requestError);
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <section
      className="mb-8 grid grid-cols-1 gap-5 border-b pb-8"
      aria-labelledby="assessed-import-heading"
    >
      <div>
        <h2
          ref={headingRef}
          id="assessed-import-heading"
          tabIndex={-1}
          className="text-lg"
        >
          Importar arquivo CSV
        </h2>
        <p className="text-sm text-muted-foreground">
          Leia, valide e confira os registros antes de gravá-los no banco.
        </p>
      </div>

      <CsvFileFields
        value={csvFile}
        onChange={(value) => {
          setCsvFile(value);
          setPreview(null);
          setError("");
        }}
        onError={setError}
        disabled={isImporting}
      />

      {error && <ErrorAlert>{error}</ErrorAlert>}

      {preview && (
        <div>
          <DataTable
            title="Prévia dos valores venais"
            columns={previewColumns}
            records={preview.sample}
            // O mesmo ano pode se repetir: quem recusa é a API.
            getRowId={(record) => String(preview.sample.indexOf(record))}
          />
          <p className="mt-3 text-sm text-muted-foreground">
            {preview.records.length > PREVIEW_SIZE
              ? `Exibindo os primeiros ${PREVIEW_SIZE} registros de ${preview.records.length}. `
              : ""}
            Todos os registros foram validados antes da importação.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3 max-sm:flex-col">
        <Button
          variant="outline"
          onClick={downloadTemplate}
          disabled={isImporting}
        >
          <Download />
          Baixar modelo CSV
        </Button>
        <Button
          variant="outline"
          onClick={handleRead}
          disabled={!csvFile.file || isImporting}
        >
          <Eye />
          Ler e validar CSV
        </Button>
        {preview && (
          <BusyButton
            icon={FileInput}
            isBusy={isImporting}
            busyLabel="Importando..."
            onClick={handleImport}
          >
            Importar {preview.records.length} registro(s)
          </BusyButton>
        )}
      </div>
    </section>
  );
}

export default AssessedValueImport;

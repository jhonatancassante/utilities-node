"use client";

import { useEffect, useState } from "react";
import Switch from "@/components/Switch";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import Button from "@/components/Button";
import FileDropzone from "@/components/FileDropzone";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";
import requestAPI, {
  type APIError,
  type RealEstatePropertyItem,
  type RecordsPage,
} from "@/lib/client/api.ts";
import { readCsvFile } from "@/lib/client/csv-import.ts";
import {
  parsePropertiesCsv,
  type PropertyImportRecord,
} from "@/lib/client/real-estate-property-csv.ts";
import getGroupingIssues from "@/lib/client/real-estate-property-grouping.ts";
import type { ImportProgress } from "@/lib/client/real-estate-property-import.ts";
import {
  deleteRealEstatePropertyImportDraft,
  getRealEstatePropertyImportDraft,
  saveRealEstatePropertyImportDraft,
} from "@/lib/client/real-estate-property-import-draft.ts";

type RealEstatePropertyBulkModalProps = {
  onSubmit: (
    records: PropertyImportRecord[],
    onProgress: (progress: ImportProgress) => void,
  ) => Promise<boolean>;
  isSaving: boolean;
};

// `ctm` entre as propriedades conhecidas: é por ele que getGroupingIssues agrupa.
type Registry = RecordsPage<RealEstatePropertyItem> & {
  latest_exercise: number | null;
};

function RealEstatePropertyBulkModal({
  onSubmit,
  isSaving,
}: RealEstatePropertyBulkModalProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [encoding, setEncoding] = useState("UTF-8");
  const [delimiter, setDelimiter] = useState(";");
  // `null` enquanto a pessoa não escolhe: vale o padrão do ano informado.
  const [updatedChoice, setUpdatedChoice] = useState<boolean | null>(null);
  const [records, setRecords] = useState<PropertyImportRecord[] | null>(null);
  const [groupingIssues, setGroupingIssues] = useState<
    ReturnType<typeof getGroupingIssues<PropertyImportRecord>>
  >([]);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<ImportProgress | null>(null);

  const {
    data: registry,
    isLoading: isLoadingRegistry,
    mutate: reloadRegistry,
  } = useSWR<Registry, APIError>(
    /^\d{4}$/.test(year)
      ? `/api/v1/admin/real-estate-properties?annual=true&year=${year}&page_size=1`
      : null,
    requestAPI,
    { revalidateOnFocus: false, shouldRetryOnError: false },
  );
  // Sem o cadastro carregado, `undefined > 0` é falso.
  const isUpdated = updatedChoice ?? (registry?.total as number) > 0;
  // Mesma regra do servidor, que decide de fato (models/real-estate-property.ts).
  const isNewExercise =
    Boolean(registry) && Number(year) > (registry!.latest_exercise ?? 0);

  useEffect(() => {
    let active = true;
    getRealEstatePropertyImportDraft()
      .then((draft) => {
        if (!active || !draft) {
          return;
        }
        setRecords(draft);
        setYear(String(draft[0]?.year ?? new Date().getFullYear()));
        setUpdatedChoice(!draft[0]?.annual);
        setGroupingIssues(getGroupingIssues(draft));
      })
      .catch(() => {
        if (active) {
          setError(
            "Não foi possível recuperar a prévia salva neste navegador.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Qualquer mudança no arquivo ou nas opções invalida a prévia lida.
  function resetPreview() {
    setRecords(null);
    setGroupingIssues([]);
    setError("");
    deleteRealEstatePropertyImportDraft().catch(() => {});
  }

  async function handleOpenGroupingReview() {
    try {
      await saveRealEstatePropertyImportDraft(records!);
      router.push("/admin/real-estate-properties/import-review");
    } catch {
      setError(
        "Não foi possível preparar a página de correção. Verifique o armazenamento do navegador.",
      );
    }
  }

  async function handleReadFile() {
    if (
      !year.trim() ||
      !Number.isInteger(Number(year)) ||
      Number(year) < 1 ||
      Number(year) > 9999
    ) {
      setError("Informe um ano válido antes de ler o arquivo.");
      return;
    }
    if (!file) {
      setError("Selecione um arquivo CSV.");
      return;
    }
    try {
      const parsed = parsePropertiesCsv(await readCsvFile(file, encoding), {
        delimiter,
        year: Number(year),
        annual: !isUpdated,
      });
      setRecords(parsed);
      setUpdatedChoice(isUpdated);
      setGroupingIssues(getGroupingIssues(parsed));
      setProgress(null);
      setError("");
    } catch (parseError) {
      setRecords(null);
      setGroupingIssues([]);
      setError((parseError as Error).message);
    }
  }

  return (
    <section className={styles.importSection}>
      <div className={styles.sectionTitle}>
        <div>
          <h2>Importar imóveis por arquivo CSV</h2>
          <p>
            Informe o exercício e a situação de atualização. O arquivo deve
            conter os 19 campos do cadastro e pode importar até 100.000 imóveis.
          </p>
        </div>
        <i className="fas fa-file-csv" aria-hidden="true"></i>
      </div>
      <div className={styles.importSettings}>
        <label>
          <span className={shared.label}>Ano *</span>
          <input
            className={shared.input}
            type="number"
            min="1"
            max="9999"
            step="1"
            value={year}
            onChange={(event) => {
              setYear(event.target.value);
              setUpdatedChoice(null);
              resetPreview();
            }}
            required
          />
        </label>
        <label className={styles.switchField}>
          <span className={shared.label}>Atualizado</span>
          <Switch
            checked={isUpdated}
            onChange={(event) => {
              setUpdatedChoice(event.target.checked);
              resetPreview();
            }}
          />
        </label>
        {isNewExercise && (
          <p className={styles.newExercise} role="status">
            O exercício {year} ainda não foi lançado. O arquivo será lançado no
            anual e no atualizado de uma só vez.
          </p>
        )}
      </div>
      <div className={styles.fileField}>
        <span className={shared.label}>Arquivo CSV *</span>
        <FileDropzone
          label="Arraste um arquivo CSV ou clique para selecionar"
          accept=".csv,text/csv"
          onFiles={(files) => {
            const selectedFile = files[0];
            if (!selectedFile) {
              return;
            }
            if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
              setFile(null);
              resetPreview();
              setError("Selecione um arquivo com extensão .csv.");
              return;
            }
            setFile(selectedFile);
            resetPreview();
          }}
        />
        {file && (
          <div className={styles.selectedFile}>
            <span>{file.name}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFile(null);
                resetPreview();
              }}
              disabled={isSaving}
            >
              Limpar arquivo
            </Button>
          </div>
        )}
      </div>
      <div className={styles.formatSettings}>
        <label>
          <span className={shared.label}>Codificação *</span>
          <select
            className={shared.input}
            value={encoding}
            onChange={(event) => {
              setEncoding(event.target.value);
              resetPreview();
            }}
          >
            <option value="UTF-8">UTF-8</option>
            <option value="windows-1252">Windows-1252 (ANSI)</option>
            <option value="ISO-8859-1">ISO-8859-1</option>
          </select>
        </label>
        <label>
          <span className={shared.label}>Delimitador *</span>
          <select
            className={shared.input}
            value={delimiter}
            onChange={(event) => {
              setDelimiter(event.target.value);
              resetPreview();
            }}
          >
            <option value=";">Ponto e vírgula (;)</option>
            <option value=",">Vírgula (,)</option>
            <option value={"\t"}>Tabulação</option>
          </select>
        </label>
      </div>
      <div className={styles.importActions}>
        <Button
          type="button"
          variant="outline"
          icon="fa-eye"
          onClick={handleReadFile}
          disabled={!file || isSaving || !year.trim() || isLoadingRegistry}
        >
          Ler e validar CSV
        </Button>
        {records && groupingIssues.length > 0 && (
          <Button
            type="button"
            variant="outline"
            icon="fa-triangle-exclamation"
            onClick={handleOpenGroupingReview}
            disabled={isSaving}
          >
            Revisar englobamento ({groupingIssues.length} CTM)
          </Button>
        )}
        {records && (
          <Button
            type="button"
            icon="fa-file-import"
            onClick={async () => {
              const succeeded = await onSubmit(records, setProgress);
              if (succeeded) {
                setFile(null);
                resetPreview();
                setUpdatedChoice(null);
                await reloadRegistry();
              }
            }}
            disabled={isSaving}
          >
            {isSaving
              ? "Importando..."
              : "Importar " + records.length + " imóvel(is)"}
          </Button>
        )}
      </div>
      {isSaving && (
        <div className={styles.importProgress} role="status" aria-live="polite">
          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
          <span>
            {progress?.stage === "uploading"
              ? "Enviando lote " +
                progress.current +
                " de " +
                progress.total +
                "..."
              : progress?.stage === "finalizing"
                ? "Finalizando a importação e gravando os imóveis..."
                : "Preparando a importação..."}{" "}
            Não feche esta página.
          </span>
        </div>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {records && (
        <div className={styles.preview}>
          <div className={styles.previewHeading}>
            <strong>{records.length} imóvel(is) lidos.</strong>
            <span>
              Ano: {year} · Cadastro:{" "}
              {isNewExercise
                ? "anual e atualizado"
                : isUpdated
                  ? "atualizado"
                  : "anual"}
            </span>
          </div>
          {groupingIssues.length > 0 ? (
            <div className={styles.groupingWarning} role="alert">
              <strong>
                Foram encontradas inconsistências de englobamento em{" "}
                {groupingIssues.length} CTM(s).
              </strong>
              <p>
                Revise os cadastros antes de importar. Este aviso não impede a
                gravação no banco de dados.
              </p>
            </div>
          ) : (
            <p>
              Nenhuma inconsistência de englobamento foi encontrada. Confira a
              quantidade antes de concluir a importação.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default RealEstatePropertyBulkModal;

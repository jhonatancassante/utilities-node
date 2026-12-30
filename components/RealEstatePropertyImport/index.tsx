"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, FileInput, TriangleAlert } from "lucide-react";
import useSWR from "swr";

import BusyButton from "@/components/BusyButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import CsvFileFields, { NO_CSV_FILE } from "@/components/CsvFileFields";
import ErrorAlert from "@/components/ErrorAlert";
import StatCard from "@/components/StatCard";
import SwitchField from "@/components/SwitchField";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import requestAPI, {
  type APIError,
  type RealEstatePropertyItem,
  type RecordsPage,
} from "@/lib/client/api.ts";
import { readCsvFile } from "@/lib/client/csv-import.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";
import {
  parsePropertiesCsv,
  type PropertyImportRecord,
} from "@/lib/client/real-estate-property-csv.ts";
import getGroupingIssues from "@/lib/client/real-estate-property-grouping.ts";
import {
  deleteRealEstatePropertyImportDraft,
  getRealEstatePropertyImportDraft,
  saveRealEstatePropertyImportDraft,
} from "@/lib/client/real-estate-property-import-draft.ts";
import {
  importProperties,
  type ImportProgress,
} from "@/lib/client/real-estate-property-import.ts";

type Registry = RecordsPage<RealEstatePropertyItem> & {
  latest_exercise: number | null;
};

function describeProgress(progress: ImportProgress | null) {
  if (!progress) {
    return { value: 0, text: "Preparando a importação..." };
  }
  if (progress.stage === "finalizing") {
    return {
      value: 100,
      text: "Finalizando a importação e gravando os imóveis...",
    };
  }
  const { current, total } = progress;
  return {
    value: ((current - 1) / total) * 100,
    text: `Enviando lote ${current} de ${total}...`,
  };
}

// Leitura, conferência e gravação da planilha CSV do cadastro imobiliário.
function RealEstatePropertyImport({ onImported }: { onImported: () => void }) {
  const router = useRouter();
  const yearId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [csvFile, setCsvFile] = useState(NO_CSV_FILE);
  const [year, setYear] = useState(String(new Date().getFullYear()));
  // `null` enquanto a pessoa não escolhe: vale o padrão do ano informado.
  const [updatedChoice, setUpdatedChoice] = useState<boolean | null>(null);
  const [records, setRecords] = useState<PropertyImportRecord[] | null>(null);
  const [issueCount, setIssueCount] = useState(0);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  // A pergunta antes de sobrescrever; `resolve` leva a resposta à importação.
  const [question, setQuestion] = useState<{
    message: string;
    resolve: (confirmed: boolean) => void;
  } | null>(null);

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
  const isUpdated = updatedChoice ?? Boolean(registry && registry.total > 0);
  // Mesma regra do servidor, que decide de fato (models/real-estate-property.ts).
  const isNewExercise =
    Boolean(registry) && Number(year) > (registry!.latest_exercise ?? 0);

  function showRecords(nextRecords: PropertyImportRecord[]) {
    setRecords(nextRecords);
    setIssueCount(getGroupingIssues(nextRecords).length);
  }

  useEffect(() => {
    let active = true;
    getRealEstatePropertyImportDraft()
      .then((draft) => {
        if (!active || !draft) {
          return;
        }
        showRecords(draft);
        setYear(String(draft[0]?.year ?? new Date().getFullYear()));
        setUpdatedChoice(!draft[0]?.annual);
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
    setError("");
    deleteRealEstatePropertyImportDraft().catch(() => {});
  }

  async function handleReview() {
    try {
      await saveRealEstatePropertyImportDraft(records!);
      router.push("/admin/real-estate-properties/import-review");
    } catch {
      setError(
        "Não foi possível preparar a página de correção. Verifique o armazenamento do navegador.",
      );
    }
  }

  async function handleRead() {
    const exercise = Number(year);
    if (!Number.isInteger(exercise) || exercise < 1 || exercise > 9999) {
      setError("Informe um ano válido antes de ler o arquivo.");
      return;
    }
    try {
      showRecords(
        parsePropertiesCsv(await readCsvFile(csvFile.file!, csvFile.encoding), {
          delimiter: csvFile.delimiter,
          year: exercise,
          annual: !isUpdated,
        }),
      );
      setUpdatedChoice(isUpdated);
      setError("");
    } catch (parseError) {
      setRecords(null);
      setError((parseError as Error).message);
    }
  }

  async function handleImport() {
    setIsSaving(true);
    setProgress(null);
    try {
      const imported = await importProperties(records!, {
        onProgress: setProgress,
        confirmOverwrite: (message) =>
          new Promise((resolve) => setQuestion({ message, resolve })),
      });
      if (imported) {
        showSuccess(`${records!.length} imóvel(is) importado(s) com sucesso.`);
        setCsvFile({ ...csvFile, file: null });
        setUpdatedChoice(null);
        resetPreview();
        // O botão some com a prévia: sem isto, o foco voltaria ao começo da página.
        headingRef.current?.focus({ preventScroll: true });
        reloadRegistry();
        onImported();
      }
    } catch (requestError) {
      showError(requestError);
    } finally {
      setIsSaving(false);
    }
  }

  function answer(confirmed: boolean) {
    question!.resolve(confirmed);
    setQuestion(null);
  }

  const { value: progressValue, text: progressText } =
    describeProgress(progress);

  return (
    <section
      className="mb-8 grid grid-cols-1 gap-5 border-b pb-8"
      aria-labelledby="property-import-heading"
    >
      <div>
        <h2
          ref={headingRef}
          id="property-import-heading"
          tabIndex={-1}
          className="text-lg"
        >
          Importar imóveis por arquivo CSV
        </h2>
        <p className="text-sm text-muted-foreground">
          Informe o exercício e a situação de atualização. O arquivo deve conter
          os 19 campos do cadastro e pode importar até 100.000 imóveis.
        </p>
      </div>

      <div className="flex items-end gap-6 max-sm:flex-col max-sm:items-start">
        <Field className="w-40">
          <FieldLabel htmlFor={yearId}>Ano *</FieldLabel>
          <Input
            id={yearId}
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
            readOnly={isSaving}
            required
          />
        </Field>
        <div className="flex h-9 items-center">
          <SwitchField
            label="Atualizado"
            checked={isUpdated}
            onChange={(checked) => {
              setUpdatedChoice(checked);
              resetPreview();
            }}
            disabled={isSaving}
          />
        </div>
      </div>
      {isNewExercise && (
        <p className="text-sm text-muted-foreground" role="status">
          O exercício {year} ainda não foi lançado. O arquivo será lançado no
          anual e no atualizado de uma só vez.
        </p>
      )}

      <CsvFileFields
        value={csvFile}
        onChange={(value) => {
          setCsvFile(value);
          resetPreview();
        }}
        onError={setError}
        disabled={isSaving}
      />

      {error && <ErrorAlert>{error}</ErrorAlert>}

      {records && (
        <div className="grid gap-4">
          <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
            <StatCard
              label="Imóveis lidos"
              value={records.length.toLocaleString("pt-BR")}
            />
            <StatCard
              label="Ano"
              value={year}
              hint={`Cadastro ${
                isNewExercise
                  ? "anual e atualizado"
                  : isUpdated
                    ? "atualizado"
                    : "anual"
              }`}
            />
            <StatCard
              label="CTMs com inconsistência"
              value={issueCount.toLocaleString("pt-BR")}
              hint="No englobamento dos cadastros"
            />
          </div>
          {issueCount > 0 ? (
            <Alert variant="warning">
              <TriangleAlert />
              <AlertTitle>
                Foram encontradas inconsistências de englobamento em{" "}
                {issueCount} CTM(s).
              </AlertTitle>
              <AlertDescription>
                Revise os cadastros antes de importar. Este aviso não impede a
                gravação no banco de dados.
              </AlertDescription>
            </Alert>
          ) : (
            <p className="text-sm text-muted-foreground" role="status">
              Nenhuma inconsistência de englobamento foi encontrada. Confira a
              quantidade antes de concluir a importação.
            </p>
          )}
        </div>
      )}

      {isSaving && (
        <Progress value={progressValue}>
          <ProgressLabel role="status">
            {progressText} Não feche esta página.
          </ProgressLabel>
        </Progress>
      )}

      <div className="flex flex-wrap gap-3 max-sm:flex-col">
        <Button
          variant="outline"
          onClick={handleRead}
          disabled={
            !csvFile.file || isSaving || !year.trim() || isLoadingRegistry
          }
        >
          <Eye />
          Ler e validar CSV
        </Button>
        {records && issueCount > 0 && (
          <Button variant="outline" onClick={handleReview} disabled={isSaving}>
            <TriangleAlert />
            Revisar englobamento ({issueCount} CTM)
          </Button>
        )}
        {records && (
          <BusyButton
            icon={FileInput}
            isBusy={isSaving}
            busyLabel="Importando..."
            onClick={handleImport}
          >
            Importar {records.length.toLocaleString("pt-BR")} imóvel(is)
          </BusyButton>
        )}
      </div>

      {question && (
        <ConfirmDialog
          open
          onOpenChange={() => answer(false)}
          title="Importar imóveis?"
          confirmLabel="Importar"
          onConfirm={() => answer(true)}
        >
          {question.message} Deseja continuar?
        </ConfirmDialog>
      )}
    </section>
  );
}

export default RealEstatePropertyImport;

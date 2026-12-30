"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, ListChecks, Save } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import BusyButton from "@/components/BusyButton";
import DataTable from "@/components/DataTable";
import ErrorAlert from "@/components/ErrorAlert";
import StatCard from "@/components/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NativeSelect } from "@/components/ui/native-select";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import type { PropertyImportRecord } from "@/lib/client/real-estate-property-csv.ts";
import getGroupingIssues, {
  changeGrouping,
  getPositionsToReview,
} from "@/lib/client/real-estate-property-grouping.ts";
import {
  getRealEstatePropertyImportDraft,
  saveRealEstatePropertyImportDraft,
} from "@/lib/client/real-estate-property-import-draft.ts";

const LIST_PATH = "/admin/real-estate-properties";

const GROUPINGS = [
  { value: "I", label: "I — Individual" },
  { value: "P", label: "P — Principal" },
  { value: "A", label: "A — Agregado" },
];

// O cadastro do arquivo, a posição dele e o que falta corrigir no CTM.
type ReviewRow = {
  position: number;
  record: PropertyImportRecord;
  issues: string[];
};

const column = createColumns<ReviewRow>();

function getColumns(onChange: (positions: number[], grouping: string) => void) {
  return column.columns([
    column.accessor(({ record }) => record.ctm, { id: "ctm", header: "CTM" }),
    column.accessor(({ record }) => record.physical_registration, {
      id: "physical_registration",
      header: "Cadastro do imóvel",
      enableHiding: false,
    }),
    column.accessor(({ record }) => record.physical_property_id, {
      id: "physical_property_id",
      header: "ID físico",
    }),
    column.accessor(({ record }) => record.ctm_count, {
      id: "ctm_count",
      header: "CTM Count",
    }),
    column.accessor(({ record }) => record.grouping, {
      id: "grouping",
      header: "Englobamento",
      cell: ({
        row: {
          original: { position, record },
        },
      }) => {
        const grouping = String(record.grouping);
        return (
          <NativeSelect
            size="sm"
            className="w-40"
            value={grouping}
            onChange={(event) => onChange([position], event.target.value)}
            aria-label={`Englobamento do cadastro ${record.physical_registration}`}
          >
            {/* O arquivo pode trazer uma letra que não existe. */}
            {!GROUPINGS.some(({ value }) => value === grouping) && (
              <option value={grouping}>{grouping} — Inválido</option>
            )}
            {GROUPINGS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        );
      },
    }),
    column.accessor(({ issues }) => (issues.length ? "Revisar" : "Correto"), {
      id: "status",
      header: "Situação",
      cell: ({
        getValue,
        row: {
          original: { issues },
        },
      }) => (
        <div className="flex min-w-70 items-start gap-2 whitespace-normal">
          <Badge variant={issues.length ? "warning" : "success"}>
            {getValue()}
          </Badge>
          <span className="text-xs">{issues.join(" ")}</span>
        </div>
      ),
    }),
  ]);
}

function RealEstatePropertyGroupingReviewPage() {
  const router = useRouter();
  const access = useAccessGate({
    checks: [adminSectionCheck("real-estate-properties")],
  });
  const [draft, setDraft] = useState<PropertyImportRecord[]>([]);
  // Só os cadastros que chegaram com problema. Os corrigidos continuam na lista, para a
  // linha não sumir debaixo do mouse.
  const [positions, setPositions] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;
    getRealEstatePropertyImportDraft()
      .then((savedDraft) => {
        if (!active) {
          return;
        }
        if (!savedDraft) {
          setLoadError(
            "A prévia da importação não foi encontrada. Volte à página de imóveis e leia o CSV novamente.",
          );
          return;
        }
        setDraft(savedDraft);
        setPositions(getPositionsToReview(savedDraft));
      })
      .catch(() => {
        if (active) {
          setLoadError("Não foi possível recuperar os dados do arquivo CSV.");
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const groups = useMemo(
    () => getGroupingIssues(positions.map((position) => draft[position]!)),
    [draft, positions],
  );
  const rows = useMemo(() => {
    const issuesByRecord = new Map(
      groups.flatMap(({ properties, issues }) =>
        properties.map((property) => [property, issues] as const),
      ),
    );
    return positions.map((position) => {
      const record = draft[position]!;
      return { position, record, issues: issuesByRecord.get(record) ?? [] };
    });
  }, [draft, groups, positions]);
  const columns = useMemo(() => getColumns(handleChange), []);

  function handleChange(changed: number[], grouping: string) {
    setDraft((current) => changeGrouping(current, changed, grouping));
  }

  async function handleSave() {
    setIsSaving(true);
    setSaveError("");
    try {
      await saveRealEstatePropertyImportDraft(draft);
      router.push(LIST_PATH);
    } catch {
      setSaveError("Não foi possível salvar as correções no navegador.");
      setIsSaving(false);
    }
  }

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <AdminShell
      back={{ href: LIST_PATH, label: "Voltar sem salvar" }}
      icon={ListChecks}
      tag="IMPORTAÇÃO DE IMÓVEIS"
      title="Revisar englobamento"
      intro="Confira os cadastros agrupados por CTM e ajuste a classificação de englobamento. As alterações serão aplicadas somente à prévia do CSV, antes do envio ao banco de dados."
    >
      <div className="grid grid-cols-1 gap-6">
        {loadError && <ErrorAlert>{loadError}</ErrorAlert>}

        {!isLoading && !loadError && groups.length === 0 && (
          <Alert role="status">
            <CircleCheck />
            <AlertTitle>
              Nenhuma inconsistência de englobamento encontrada.
            </AlertTitle>
            <AlertDescription>
              Você pode salvar e retornar à importação.
            </AlertDescription>
          </Alert>
        )}

        {groups.length > 0 && (
          <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
            <StatCard
              label="CTMs com inconsistências"
              value={groups.length.toLocaleString("pt-BR")}
            />
            <StatCard
              label="Cadastros para revisar"
              value={rows
                .filter(({ issues }) => issues.length > 0)
                .length.toLocaleString("pt-BR")}
            />
          </div>
        )}

        {(isLoading || rows.length > 0) && (
          <DataTable
            title="Cadastros por CTM"
            columns={columns}
            records={rows}
            isLoading={isLoading}
            getRowId={({ position }) => String(position)}
            getRowLabel={({ record }) =>
              `o cadastro ${record.physical_registration}`
            }
            keepPage
            renderSelection={(ids, clear) => (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="outline" size="sm" />}
                >
                  <ListChecks />
                  Mudar englobamento ({ids.length})
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-auto">
                  {GROUPINGS.map(({ value, label }) => (
                    <DropdownMenuItem
                      key={value}
                      onClick={() => {
                        handleChange(ids.map(Number), value);
                        clear();
                      }}
                    >
                      {label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          />
        )}

        {saveError && <ErrorAlert>{saveError}</ErrorAlert>}

        <div className="flex justify-end gap-3 max-sm:flex-col-reverse">
          <Button
            variant="outline"
            size="lg"
            onClick={() => router.push(LIST_PATH)}
            disabled={isSaving}
          >
            Voltar sem salvar
          </Button>
          <BusyButton
            size="lg"
            icon={Save}
            isBusy={isSaving}
            busyLabel="Salvando..."
            onClick={handleSave}
            disabled={isLoading || Boolean(loadError)}
          >
            Salvar correções
          </BusyButton>
        </div>
        <p className="text-xs text-muted-foreground">
          A revisão é opcional. Mesmo que ainda existam inconsistências, a
          importação continuará disponível na página anterior.
        </p>
      </div>
    </AdminShell>
  );
}

export default RealEstatePropertyGroupingReviewPage;

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, Plus } from "lucide-react";
import useSWR from "swr";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import AssessedValueImport from "@/components/AssessedValueImport";
import DataTable from "@/components/DataTable";
import DeleteSelected from "@/components/DeleteSelected";
import RowLink from "@/components/RowLink";
import SearchField from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import requestAPI, { type AssessedValueItem } from "@/lib/client/api.ts";
import { getAssessedValueColumns } from "@/lib/client/assessed-value-columns.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import { showError } from "@/lib/client/feedback.ts";

const column = createColumns<AssessedValueItem>();

function getColumns(canUpdate: boolean) {
  return column.columns([
    ...getAssessedValueColumns<AssessedValueItem>(),
    column.display({
      id: "actions",
      cell: ({ row: { original: record } }) => (
        <RowLink
          href={`/admin/assessed-values/${record.id}`}
          name={`os valores de ${record.year}`}
          editable={canUpdate}
        />
      ),
    }),
  ]);
}

function AssessedValuesPage() {
  const router = useRouter();
  const access = useAccessGate({
    checks: [adminSectionCheck("assessed-values")],
  });
  const [search, setSearch] = useState("");

  const { data, error, isLoading, mutate } = useSWR(
    access.state === "allowed" ? "/api/v1/admin/assessed-values" : null,
    (path: string) => requestAPI<AssessedValueItem[]>(path),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );

  const canUpdate = Boolean(
    access.user?.features.includes("update:assessed_value"),
  );
  const columns = useMemo(() => getColumns(canUpdate), [canUpdate]);
  const records = useMemo(() => {
    const term = search.trim().toLowerCase();
    return data?.filter(
      ({ year, decree }) =>
        String(year).includes(term) ||
        String(decree ?? "")
          .toLowerCase()
          .includes(term),
    );
  }, [data, search]);

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const { features } = access.user;
  const canCreate = features.includes("create:assessed_value");

  return (
    <AdminShell
      icon={Calculator}
      title="Valores venais"
      intro="Consulte e mantenha os valores venais de cada exercício, com suporte a cadastro individual e importação de planilhas CSV."
    >
      {canCreate && <AssessedValueImport onImported={() => mutate()} />}

      <DataTable
        title="Registros cadastrados"
        columns={columns}
        records={records}
        isLoading={isLoading}
        hasError={Boolean(error)}
        getRowLabel={({ year }) => `o ano ${year}`}
        filters={
          <>
            <SearchField
              label="Pesquisar por ano ou decreto"
              placeholder="Ex.: 2026 ou 123/2026"
              value={search}
              onChange={setSearch}
            />
            {canCreate && (
              <Button
                className="self-end max-md:w-full"
                onClick={() => router.push("/admin/assessed-values/new")}
              >
                <Plus />
                Novo cadastro
              </Button>
            )}
          </>
        }
        renderSelection={
          features.includes("delete:assessed_value")
            ? (ids, clear) => (
                <DeleteSelected
                  ids={ids}
                  endpoint="/api/v1/admin/assessed-values/bulk"
                  title="Excluir valores venais?"
                  selection="os valores venais selecionados"
                  result="registro(s) excluído(s)"
                  onDeleted={() => {
                    clear();
                    mutate();
                  }}
                />
              )
            : undefined
        }
      />
    </AdminShell>
  );
}

export default AssessedValuesPage;

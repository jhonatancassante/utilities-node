"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { IdCardLanyard, Plus } from "lucide-react";
import useSWR from "swr";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import DataTable from "@/components/DataTable";
import DeleteSelected from "@/components/DeleteSelected";
import RowLink from "@/components/RowLink";
import SearchField from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import requestAPI, { type PositionItem } from "@/lib/client/api.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import { showError } from "@/lib/client/feedback.ts";
import { formatDateTime } from "@/lib/client/format.ts";
import { normalizeSearchText } from "@/lib/shared/search-text.ts";

const column = createColumns<PositionItem>();

function getColumns(canUpdate: boolean) {
  return column.columns([
    column.accessor("name", {
      header: "Cargo",
      // Diz de quem é a linha.
      enableHiding: false,
      meta: { className: "w-full font-medium" },
    }),
    column.accessor("updated_at", {
      header: "Última atualização",
      cell: ({ getValue }) => formatDateTime(getValue()),
    }),
    column.display({
      id: "actions",
      cell: ({ row: { original: record } }) => (
        <RowLink
          href={`/admin/positions/${record.id}`}
          name={`o cargo ${record.name}`}
          editable={canUpdate}
        />
      ),
    }),
  ]);
}

function PositionsPage() {
  const router = useRouter();
  const access = useAccessGate({ checks: [adminSectionCheck("positions")] });
  const [search, setSearch] = useState("");

  const { data, error, isLoading, mutate } = useSWR(
    access.state === "allowed" ? "/api/v1/admin/positions" : null,
    (path: string) => requestAPI<PositionItem[]>(path),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );

  const canUpdate = Boolean(access.user?.features.includes("update:position"));
  const columns = useMemo(() => getColumns(canUpdate), [canUpdate]);
  const records = useMemo(() => {
    const term = normalizeSearchText(search).trim();
    return data?.filter(({ name }) => normalizeSearchText(name).includes(term));
  }, [data, search]);

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const { features } = access.user;

  return (
    <AdminShell
      icon={IdCardLanyard}
      title="Cargos"
      intro="Consulte, cadastre, altere e exclua os cargos disponíveis para identificação funcional dos usuários."
    >
      <DataTable
        title="Cargos cadastrados"
        columns={columns}
        records={records}
        isLoading={isLoading}
        hasError={Boolean(error)}
        emptyMessage="Nenhum cargo encontrado."
        getRowLabel={({ name }) => `o cargo ${name}`}
        filters={
          <>
            <SearchField
              label="Pesquisar cargo"
              placeholder="Digite o nome do cargo"
              value={search}
              onChange={setSearch}
            />
            {features.includes("create:position") && (
              <Button
                className="self-end max-md:w-full"
                onClick={() => router.push("/admin/positions/new")}
              >
                <Plus />
                Novo cargo
              </Button>
            )}
          </>
        }
        renderSelection={
          features.includes("delete:position")
            ? (ids, clear) => (
                <DeleteSelected
                  ids={ids}
                  endpoint="/api/v1/admin/positions/bulk"
                  title="Excluir cargos?"
                  selection="os cargos selecionados"
                  result="cargo(s) excluído(s)"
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

export default PositionsPage;

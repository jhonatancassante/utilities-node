"use client";

import { Database } from "lucide-react";
import useSWR from "swr";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import DataTable from "@/components/DataTable";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import requestAPI, { type MigrationEventItem } from "@/lib/client/api.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import { showError } from "@/lib/client/feedback.ts";
import { formatDateTime } from "@/lib/client/format.ts";

const column = createColumns<MigrationEventItem>();

const columns = column.columns([
  column.accessor("id", { header: "ID" }),
  column.accessor("name", {
    header: "Migration",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  }),
  column.accessor("run_on", {
    header: "Executada em",
    cell: ({ row }) => formatDateTime(row.original.run_on),
  }),
]);

export default function AdminMigrationAuditPage() {
  const access = useAccessGate({
    checks: [featureCheck("read:audit")],
  });
  const { data, error, isLoading } = useSWR(
    access.state === "allowed" ? "/api/v1/admin/audit/migrations" : null,
    (path: string) => requestAPI<MigrationEventItem[]>(path),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <AdminShell
      back={{ href: "/admin/audit", label: "Voltar para auditoria" }}
      icon={Database}
      tag="AUDITORIA"
      title="Migrations executadas"
      intro="Histórico das migrations registradas pelo node-pg-migrate no banco de dados atual."
    >
      <DataTable
        title="Migrations registradas"
        columns={columns}
        records={data}
        isLoading={isLoading}
        hasError={Boolean(error)}
        emptyMessage="Ainda não há migrations registradas neste banco de dados."
      />

      <p className="mt-4 text-xs leading-normal text-muted-foreground">
        Os registros são lidos diretamente da tabela pgmigrations. A listagem
        representa o histórico mantido pelo banco consultado e não identifica o
        usuário que iniciou cada execução.
      </p>
    </AdminShell>
  );
}

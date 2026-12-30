"use client";

import Link from "next/link";
import { UserX } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import DataTable from "@/components/DataTable";
import FilterSelect from "@/components/FilterSelect";
import SearchField from "@/components/SearchField";
import StatCard from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import usePagedRecords from "@/hooks/use-paged-records.ts";
import type { BanEventItem, BanEventsPage } from "@/lib/client/api.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import { formatDateTime } from "@/lib/client/format.ts";

const ACTIONS = [
  { value: "", label: "Todas as ações" },
  { value: "ban", label: "Banimentos" },
  { value: "unban", label: "Desbanimentos" },
];

const column = createColumns<BanEventItem>();

const columns = column.columns([
  column.accessor("username", {
    header: "Conta",
    cell: ({ row: { original: event } }) => (
      <div className="grid">
        {event.user_id ? (
          <Link
            href={`/admin/users?username=${encodeURIComponent(event.username)}`}
            className="font-medium text-primary hover:underline"
          >
            {event.username}
          </Link>
        ) : (
          <span className="font-medium">{event.username}</span>
        )}
        <span className="text-xs text-muted-foreground">{event.email}</span>
        <code className="text-xs text-muted-foreground">
          {event.user_id ?? "Conta removida"}
        </code>
      </div>
    ),
  }),
  column.accessor("action", {
    header: "Ação",
    cell: ({ row: { original: event } }) => (
      <Badge variant={event.action === "ban" ? "destructive" : "secondary"}>
        {event.action === "ban" ? "Banimento" : "Desbanimento"}
      </Badge>
    ),
  }),
  column.accessor("created_at", {
    header: "Data da ação",
    cell: ({ row }) => formatDateTime(row.original.created_at),
  }),
  column.accessor("actor_username", {
    header: "Responsável",
    cell: ({ row: { original: event } }) =>
      event.actor_username ? (
        <div className="grid">
          <span className="font-medium">{event.actor_username}</span>
          <span className="text-xs text-muted-foreground">
            {event.actor_email}
          </span>
        </div>
      ) : (
        "Não identificado (registro anterior)"
      ),
  }),
  column.accessor("is_currently_banned", {
    header: "Status atual",
    cell: ({ row: { original: event } }) => (
      <Badge variant={event.is_currently_banned ? "destructive" : "success"}>
        {event.is_currently_banned ? "Banida" : "Não banida"}
      </Badge>
    ),
  }),
  column.accessor("account_created_at", {
    header: "Criação da conta",
    cell: ({ row }) => formatDateTime(row.original.account_created_at),
  }),
  // O `id` é o nome da ordenação na API (models/audit.ts).
  column.accessor(
    (event) => formatAccountAge(event.account_created_at, event.created_at),
    { id: "account_age", header: "Idade da conta na ação" },
  ),
]);

function formatAccountAge(startValue: string, endValue: string) {
  const start = new Date(startValue);
  const end = new Date(endValue);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end < start
  ) {
    return "—";
  }

  function addMonths(date: Date, amount: number) {
    const result = new Date(date);
    const day = result.getUTCDate();

    result.setUTCDate(1);
    result.setUTCMonth(result.getUTCMonth() + amount);

    const lastDay = new Date(
      Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
    ).getUTCDate();

    result.setUTCDate(Math.min(day, lastDay));

    return result;
  }

  let totalMonths = 0;

  while (addMonths(start, totalMonths + 1) <= end) {
    totalMonths += 1;
  }

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  let cursor = addMonths(start, totalMonths);
  let days = 0;

  while (true) {
    const nextDay = new Date(cursor);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);

    if (nextDay > end) {
      break;
    }

    cursor = nextDay;
    days += 1;
  }

  const remainingMinutes = Math.floor(
    (end.getTime() - cursor.getTime()) / (60 * 1000),
  );
  const hours = Math.floor(remainingMinutes / 60);
  const minutes = remainingMinutes % 60;

  const units: [value: number, singular: string, plural: string][] = [
    [years, "ano", "anos"],
    [months, "mês", "meses"],
    [days, "dia", "dias"],
    [hours, "hora", "horas"],
    [minutes, "minuto", "minutos"],
  ];
  const firstNonZero = units.findIndex(([value]) => value > 0);

  return units
    .slice(firstNonZero === -1 ? units.length - 1 : firstNonZero)
    .map(
      ([value, singular, plural]) =>
        `${value} ${value === 1 ? singular : plural}`,
    )
    .join(", ");
}

export default function AdminBannedAuditPage() {
  const access = useAccessGate({
    checks: [featureCheck("read:audit")],
  });
  const table = usePagedRecords<BanEventItem, BanEventsPage>(
    "/api/v1/admin/audit/banned",
    { search: "", action: "" },
    { enabled: access.state === "allowed" },
  );
  const summary = table.data?.summary;
  const missingTotal = table.error ? "—" : <Skeleton className="h-8 w-12" />;

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <AdminShell
      back={{ href: "/admin/audit", label: "Voltar para auditoria" }}
      icon={UserX}
      tag="AUDITORIA"
      title="Contas banidas"
      intro="Histórico de banimentos e desbanimentos, com identificação da conta e responsável por cada ação."
    >
      <section
        className="mb-7 grid grid-cols-3 gap-4 max-md:grid-cols-1"
        aria-label="Resumo da auditoria"
      >
        <StatCard
          label="Banimentos registrados"
          value={summary?.bans ?? missingTotal}
        />
        <StatCard
          label="Desbanimentos registrados"
          value={summary?.unbans ?? missingTotal}
        />
        <StatCard
          label="Contas atualmente banidas"
          value={summary?.currently_banned ?? missingTotal}
        />
      </section>

      <DataTable
        title="Contas banidas"
        columns={columns}
        server={table}
        filters={
          <>
            <SearchField
              label="Pesquisar"
              placeholder="Nome de usuário, e-mail ou responsável"
              value={table.filters.search!}
              onChange={(value) => table.setFilter("search", value)}
            />
            <FilterSelect
              label="Tipo de ação"
              options={ACTIONS}
              value={table.filters.action!}
              onChange={(value) => table.setFilter("action", value)}
            />
          </>
        }
        emptyMessage={
          summary?.bans || summary?.unbans
            ? "Nenhum registro corresponde aos filtros."
            : "Ainda não há registros de banimento ou desbanimento."
        }
      />

      <p className="mt-4 text-xs leading-normal text-muted-foreground">
        A idade da conta é calculada até a data de cada ação. Os registros
        anteriores à implantação não possuem identificação do responsável.
      </p>
    </AdminShell>
  );
}

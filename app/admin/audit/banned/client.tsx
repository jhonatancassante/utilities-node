"use client";

import { useState } from "react";
import Link from "next/link";
import { UserX } from "lucide-react";

import AdminAuditShell from "@/components/AdminAuditShell";
import AccessFallback from "@/components/AccessFallback";
import DataTable from "@/components/legacy/DataTable";
import usePagedRecords from "@/hooks/legacy/use-paged-records.ts";
import StatusMessage from "@/components/StatusMessage";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import type { BanEventItem, BanEventsPage } from "@/lib/client/api.ts";
import { feedbackFromError } from "@/lib/client/feedback.ts";
import { formatDateTime } from "@/lib/client/format.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

function formatAccountAge(startValue: string | null, endValue: string | null) {
  if (!startValue || !endValue) {
    return "—";
  }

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

  const units: [number, string, string][] = [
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
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  const table = usePagedRecords<BanEventItem, BanEventsPage>(
    "/api/v1/admin/audit/banned",
    {
      search: searchTerm,
      action: actionFilter === "all" ? undefined : actionFilter,
    },
    { enabled: access.state === "allowed" },
  );
  const { pagination, summary } = table;
  const feedback = table.error ? feedbackFromError(table.error) : null;

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <AdminAuditShell
      icon={UserX}
      heading="Contas banidas"
      intro="Histórico de banimentos e desbanimentos, com identificação da conta e responsável por cada ação."
    >
      <section className={styles.summary} aria-label="Resumo da auditoria">
        <div>
          <strong>{summary?.bans ?? 0}</strong>
          <span>Banimentos registrados</span>
        </div>
        <div>
          <strong>{summary?.unbans ?? 0}</strong>
          <span>Desbanimentos registrados</span>
        </div>
        <div>
          <strong>{summary?.currently_banned ?? 0}</strong>
          <span>Contas atualmente banidas</span>
        </div>
      </section>

      <div className={styles.filters}>
        <label>
          <span>Pesquisar</span>
          <input
            className={shared.input}
            type="search"
            placeholder="Nome de usuário, e-mail ou responsável"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              pagination.resetPage();
            }}
          />
        </label>
        <label>
          <span>Tipo de ação</span>
          <select
            className={shared.input}
            value={actionFilter}
            onChange={(event) => {
              setActionFilter(event.target.value);
              pagination.resetPage();
            }}
          >
            <option value="all">Todas as ações</option>
            <option value="ban">Banimentos</option>
            <option value="unban">Desbanimentos</option>
          </select>
        </label>
      </div>

      {feedback && (
        <StatusMessage
          type="error"
          name={feedback.name}
          action={feedback.action}
        >
          {feedback.message}
        </StatusMessage>
      )}

      <DataTable
        records={table.records}
        loading={table.isLoading}
        loadingMessage="Carregando registros..."
        emptyMessage={
          summary?.bans || summary?.unbans
            ? "Nenhum registro corresponde aos filtros."
            : "Ainda não há registros de banimento ou desbanimento."
        }
        columns={[
          {
            key: "username",
            label: "Conta",
            render: (event) => (
              <>
                {event.user_id ? (
                  <Link
                    href={`/admin/users?username=${encodeURIComponent(event.username)}`}
                    className={styles.userLink}
                  >
                    <strong>{event.username}</strong>
                  </Link>
                ) : (
                  <strong>{event.username}</strong>
                )}
                <small>{event.email}</small>
                <code>{event.user_id ?? "Conta removida"}</code>
              </>
            ),
          },
          {
            key: "account_created_at",
            label: "Criação da conta",
            render: (event) => formatDateTime(event.account_created_at),
          },
          {
            key: "action",
            label: "Ação",
            render: (event) => (
              <span
                className={
                  event.action === "ban" ? styles.banBadge : styles.unbanBadge
                }
              >
                {event.action === "ban" ? "Banimento" : "Desbanimento"}
              </span>
            ),
          },
          {
            key: "created_at",
            label: "Data da ação",
            render: (event) => formatDateTime(event.created_at),
          },
          {
            key: "account_age",
            label: "Idade da conta na ação",
            render: (event) =>
              formatAccountAge(event.account_created_at, event.created_at),
          },
          {
            key: "actor_username",
            label: "Responsável",
            render: (event) =>
              event.actor_username ? (
                <>
                  <strong>{event.actor_username}</strong>
                  <small>{event.actor_email}</small>
                </>
              ) : (
                "Não identificado (registro anterior)"
              ),
          },
          {
            key: "is_currently_banned",
            label: "Status atual",
            render: (event) => (
              <span
                className={
                  event.is_currently_banned
                    ? styles.banBadge
                    : styles.activeBadge
                }
              >
                {event.is_currently_banned ? "Banida" : "Não banida"}
              </span>
            ),
          },
        ]}
        sort={table.sort}
        pagination={pagination}
        caption="Auditoria de contas banidas"
      />

      <p className={styles.footnote}>
        A idade da conta é calculada até a data de cada ação. Os registros
        anteriores à implantação não possuem identificação do responsável.
      </p>
    </AdminAuditShell>
  );
}

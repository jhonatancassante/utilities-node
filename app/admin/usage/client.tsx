"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import {
  CalendarDays,
  ChartColumn,
  FileText,
  Layers,
  MousePointerClick,
  UserRound,
  Users,
} from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminBackButton from "@/components/AdminBackButton";
import BarList from "@/components/BarList";
import DataTable from "@/components/legacy/DataTable";
import Layout from "@/components/Layout";
import MonthlyChart from "@/components/MonthlyChart";
import StatCard from "@/components/StatCard";
import StatusMessage from "@/components/StatusMessage";
import TableSection from "@/components/legacy/TableSection";
import usePagination from "@/hooks/use-pagination.ts";
import useSortableData from "@/hooks/use-sortable-data.ts";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import requestAPI, {
  type APIError,
  type UsageReport,
} from "@/lib/client/api.ts";
import { feedbackFromError } from "@/lib/client/feedback.ts";
import {
  formatDay,
  resolveUsageItem,
  toMonthlyBars,
} from "@/lib/client/usage-panel.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

const PERIODS = [
  { value: 7, label: "Últimos 7 dias" },
  { value: 30, label: "Últimos 30 dias" },
  { value: 90, label: "Últimos 90 dias" },
  { value: 365, label: "Últimos 365 dias" },
];

const SWR_OPTIONS = Object.freeze({
  revalidateOnFocus: false,
  shouldRetryOnError: false,
});

function formatNumber(value: number) {
  return value.toLocaleString("pt-BR");
}

function buildUrl(days: number, item: string) {
  const params = new URLSearchParams({ days: String(days) });

  if (item) {
    const [kind, slug] = item.split(":");
    params.set("kind", kind!);
    params.set("slug", slug!);
  }

  return `/api/v1/admin/usage?${params}`;
}

function UsageAdminPage() {
  const access = useAccessGate({ checks: [adminSectionCheck("usage")] });
  const [days, setDays] = useState(30);
  const [item, setItem] = useState("");

  const { data, error, isLoading } = useSWR<UsageReport, APIError>(
    access.state === "allowed" ? buildUrl(days, item) : null,
    requestAPI,
    SWR_OPTIONS,
  );

  const byDay = useMemo(
    () => (data?.by_day ?? []).map((row) => ({ ...row, id: row.day })),
    [data],
  );
  const sort = useSortableData(byDay);
  const pagination = usePagination(sort.sortedRecords);

  const barItems = useMemo(
    () =>
      (data?.by_item ?? []).flatMap((usageItem) => {
        const resolved = resolveUsageItem(usageItem);
        return resolved
          ? [
              {
                key: `${usageItem.kind}:${usageItem.slug}`,
                label: resolved.title,
                icon: resolved.icon,
                value: usageItem.total,
              },
            ]
          : [];
      }),
    [data],
  );

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const errorFeedback = error ? feedbackFromError(error) : null;
  const average = data ? data.total / data.period_days : 0;
  const selectedLabel = item
    ? barItems.find((bar) => bar.key === item)?.label
    : "todas as ferramentas e aplicações";

  return (
    <Layout>
      <main
        id="content"
        tabIndex={-1}
        className={`${shared.container} ${shared.containerUltraWide}`}
      >
        <section
          className={`${shared.card} ${shared.cardUltraWide} ${styles.card}`}
        >
          <AdminBackButton />
          <header className={styles.header}>
            <div className={shared.icon} aria-hidden="true">
              <ChartColumn />
            </div>
            <span className={shared.badge}>ADMINISTRAÇÃO</span>
            <h1>Uso do site</h1>
            <p>
              Acessos às ferramentas e aplicações, sem identificar usuários. Um
              acesso é contado uma vez por ferramenta a cada sessão do
              navegador, e o histórico começa na data da primeira contagem.
              Certidões, usuários e cartas do Pokémon TCG Pocket vêm direto do
              banco e têm todo o histórico.
            </p>
          </header>

          <div className={styles.toolbar}>
            <label className={styles.field}>
              <span className={shared.label}>Período</span>
              <select
                className={shared.input}
                value={days}
                onChange={(event) => {
                  setDays(Number(event.target.value));
                  pagination.resetPage();
                }}
              >
                {PERIODS.map((period) => (
                  <option key={period.value} value={period.value}>
                    {period.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span className={shared.label}>Ferramenta ou aplicação</span>
              <select
                className={shared.input}
                value={item}
                onChange={(event) => {
                  setItem(event.target.value);
                  pagination.resetPage();
                }}
              >
                <option value="">Todas</option>
                {barItems.length === 0 && item && (
                  <option value={item}>{item}</option>
                )}
                {[...barItems]
                  .sort((a, b) => a.label.localeCompare(b.label, "pt-BR"))
                  .map((bar) => (
                    <option key={bar.key} value={bar.key}>
                      {bar.label}
                    </option>
                  ))}
              </select>
            </label>
          </div>

          {errorFeedback && (
            <div className={styles.feedback}>
              <StatusMessage
                type="inline-error"
                name={errorFeedback.name}
                action={errorFeedback.action}
              >
                {errorFeedback.message}
              </StatusMessage>
            </div>
          )}

          {isLoading && <p role="status">Carregando números de uso...</p>}

          {data && (
            <>
              <ul className={styles.stats}>
                <li>
                  <StatCard
                    icon={MousePointerClick}
                    value={formatNumber(data.total)}
                    label="Acessos no período"
                    hint={selectedLabel}
                  />
                </li>
                <li>
                  <StatCard
                    icon={CalendarDays}
                    value={average.toLocaleString("pt-BR", {
                      maximumFractionDigits: 1,
                    })}
                    label="Média de acessos por dia"
                    hint={selectedLabel}
                  />
                </li>
                <li>
                  <StatCard
                    icon={FileText}
                    value={formatNumber(data.certificates.period_total)}
                    label="Certidões emitidas no período"
                    hint={`${formatNumber(data.certificates.current_month)} neste mês`}
                  />
                </li>
                <li>
                  <StatCard
                    icon={Users}
                    value={formatNumber(data.users.total)}
                    label="Usuários cadastrados"
                    hint={`${formatNumber(data.users.new_in_period)} no período`}
                  />
                </li>
                <li>
                  <StatCard
                    icon={UserRound}
                    value={formatNumber(data.characters.period_total)}
                    label="Fichas de personagem criadas no período"
                    hint={`${formatNumber(data.characters.current_month)} neste mês`}
                  />
                </li>
                <li>
                  <StatCard
                    icon={Layers}
                    value={formatNumber(data.pocket.cards_total)}
                    label="Cartas do Pokémon TCG Pocket marcadas"
                    hint={`por ${formatNumber(data.pocket.users_total)} usuário(s)`}
                  />
                </li>
              </ul>

              <div className={styles.charts}>
                <section className={styles.block}>
                  <h2>Certidões emitidas por mês</h2>
                  <MonthlyChart
                    title="Certidões emitidas por mês, nos últimos 12 meses"
                    label="Certidões"
                    items={toMonthlyBars(data.certificates.by_month)}
                  />
                </section>
                <section className={styles.block}>
                  <h2>Fichas criadas por mês</h2>
                  <p className={styles.note}>
                    De quem tem conta e de visitantes.
                  </p>
                  <MonthlyChart
                    title="Fichas de personagem criadas por mês, nos últimos 12 meses"
                    label="Fichas"
                    items={toMonthlyBars(data.characters.by_month)}
                  />
                </section>
                <section className={styles.block}>
                  <h2>Acessos por mês</h2>
                  <p className={styles.note}>{selectedLabel}</p>
                  <MonthlyChart
                    title="Acessos por mês, nos últimos 12 meses"
                    label="Acessos"
                    items={toMonthlyBars(data.usage_by_month)}
                  />
                </section>
              </div>

              <section className={styles.block}>
                <h2>Por ferramenta e aplicação</h2>
                <BarList
                  items={barItems}
                  formatValue={(value) => formatNumber(value)}
                />
              </section>

              <TableSection
                title="Por dia"
                countLabel={`${data.period_days} dia(s)`}
              >
                <DataTable
                  records={pagination.visibleRecords}
                  caption="Acessos por dia"
                  getRowKey={(record) => record.day}
                  columns={[
                    {
                      key: "day",
                      label: "Dia",
                      render: (record) => formatDay(record.day),
                    },
                    {
                      key: "total",
                      label: "Acessos",
                      render: (record) => formatNumber(record.total),
                    },
                  ]}
                  sort={sort}
                  pagination={pagination}
                />
              </TableSection>
            </>
          )}
        </section>
      </main>
    </Layout>
  );
}

export default UsageAdminPage;

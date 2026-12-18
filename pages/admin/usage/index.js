import { useMemo, useState } from "react";
import useSWR from "swr";

import AccessFallback from "@/components/AccessFallback";
import AdminBackButton from "@/components/AdminBackButton";
import AppHead from "@/components/AppHead";
import BarList from "@/components/BarList";
import DataTable from "@/components/DataTable";
import Layout from "@/components/Layout";
import MonthlyBars from "@/components/MonthlyBars";
import StatCard from "@/components/StatCard";
import StatusMessage from "@/components/StatusMessage";
import TableSection from "@/components/TableSection";
import usePagination from "@/hooks/use-pagination.js";
import useSortableData from "@/hooks/use-sortable-data.js";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.js";
import requestAPI from "@/lib/client/api.js";
import { feedbackFromError } from "@/lib/client/feedback.js";
import {
  formatDay,
  resolveUsageItem,
  toMonthlyBars,
} from "@/lib/client/usage-panel.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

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

function formatNumber(value) {
  return value.toLocaleString("pt-BR");
}

function buildUrl(days, item) {
  const params = new URLSearchParams({ days: String(days) });

  if (item) {
    const [kind, slug] = item.split(":");
    params.set("kind", kind);
    params.set("slug", slug);
  }

  return `/api/v1/admin/usage?${params}`;
}

function UsageAdminPage() {
  const access = useAccessGate({ checks: [adminSectionCheck("usage")] });
  const [days, setDays] = useState(30);
  const [item, setItem] = useState("");

  const { data, error, isLoading } = useSWR(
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
    return <AccessFallback title="Uso do site" access={access} />;
  }

  const errorFeedback = error ? feedbackFromError(error) : null;
  const average = data ? data.total / data.period_days : 0;
  const selectedLabel = item
    ? barItems.find((bar) => bar.key === item)?.label
    : "todas as ferramentas e aplicações";

  return (
    <>
      <AppHead
        title="Uso do site"
        description="Acompanhe o uso das ferramentas e aplicações por período e por dia."
      />
      <Layout>
        <main
          id="conteudo"
          tabIndex={-1}
          className={`${shared.container} ${shared.containerUltraWide}`}
        >
          <section
            className={`${shared.card} ${shared.cardUltraWide} ${styles.card}`}
          >
            <AdminBackButton />
            <header className={styles.header}>
              <div className={shared.icon} aria-hidden="true">
                <i className="fas fa-chart-bar"></i>
              </div>
              <span className={shared.badge}>ADMINISTRAÇÃO</span>
              <h1>Uso do site</h1>
              <p>
                Acessos às ferramentas e aplicações, sem identificar usuários.
                Um acesso é contado uma vez por ferramenta a cada sessão do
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
                      icon="fa-mouse-pointer"
                      value={formatNumber(data.total)}
                      label="Acessos no período"
                      hint={selectedLabel}
                    />
                  </li>
                  <li>
                    <StatCard
                      icon="fa-calendar-day"
                      value={average.toLocaleString("pt-BR", {
                        maximumFractionDigits: 1,
                      })}
                      label="Média de acessos por dia"
                      hint={selectedLabel}
                    />
                  </li>
                  <li>
                    <StatCard
                      icon="fa-file-alt"
                      value={formatNumber(data.certificates.period_total)}
                      label="Certidões emitidas no período"
                      hint={`${formatNumber(data.certificates.current_month)} neste mês`}
                    />
                  </li>
                  <li>
                    <StatCard
                      icon="fa-users"
                      value={formatNumber(data.users.total)}
                      label="Usuários cadastrados"
                      hint={`${formatNumber(data.users.new_in_period)} no período`}
                    />
                  </li>
                  <li>
                    <StatCard
                      icon="fa-user-shield"
                      value={formatNumber(data.characters.period_total)}
                      label="Fichas de personagem criadas no período"
                      hint={`${formatNumber(data.characters.current_month)} neste mês`}
                    />
                  </li>
                  <li>
                    <StatCard
                      icon="fa-layer-group"
                      value={formatNumber(data.pocket.cards_total)}
                      label="Cartas do Pokémon TCG Pocket marcadas"
                      hint={`por ${formatNumber(data.pocket.users_total)} usuário(s)`}
                    />
                  </li>
                </ul>

                <div className={styles.charts}>
                  <section className={styles.block}>
                    <h2>Certidões emitidas por mês</h2>
                    <MonthlyBars
                      items={toMonthlyBars(data.certificates.by_month)}
                      ariaLabel="Certidões emitidas por mês, nos últimos 12 meses"
                    />
                  </section>
                  <section className={styles.block}>
                    <h2>Fichas criadas por mês</h2>
                    <p className={styles.note}>
                      De quem tem conta e de visitantes.
                    </p>
                    <MonthlyBars
                      items={toMonthlyBars(data.characters.by_month)}
                      ariaLabel="Fichas de personagem criadas por mês, nos últimos 12 meses"
                    />
                  </section>
                  <section className={styles.block}>
                    <h2>Acessos por mês</h2>
                    <p className={styles.note}>{selectedLabel}</p>
                    <MonthlyBars
                      items={toMonthlyBars(data.usage_by_month)}
                      ariaLabel="Acessos por mês, nos últimos 12 meses"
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
    </>
  );
}

export default UsageAdminPage;

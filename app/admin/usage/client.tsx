"use client";

import { useState, type ReactNode } from "react";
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
import AdminShell from "@/components/AdminShell";
import BarList from "@/components/BarList";
import DataTable from "@/components/DataTable";
import FilterSelect from "@/components/FilterSelect";
import MonthlyChart from "@/components/MonthlyChart";
import StatCard from "@/components/StatCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import requestAPI, { type UsageReport } from "@/lib/client/api.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import { showError } from "@/lib/client/feedback.ts";
import {
  formatDay,
  resolveUsageItem,
  toMonthlyBars,
} from "@/lib/client/usage-panel.ts";

const PERIODS = [
  { value: 7, label: "Últimos 7 dias" },
  { value: 30, label: "Últimos 30 dias" },
  { value: 90, label: "Últimos 90 dias" },
  { value: 365, label: "Últimos 365 dias" },
];

const SWR_OPTIONS = Object.freeze({
  revalidateOnFocus: false,
  shouldRetryOnError: false,
  onError: showError,
});

const ALL_ITEMS = "todas as ferramentas e aplicações";
const STAT_SKELETONS = [1, 2, 3, 4, 5, 6];

function formatNumber(value: number) {
  return value.toLocaleString("pt-BR");
}

const column = createColumns<UsageReport["by_day"][number]>();

const columns = column.columns([
  column.accessor("day", {
    header: "Dia",
    cell: ({ row }) => formatDay(row.original.day),
  }),
  column.accessor("total", {
    header: "Acessos",
    cell: ({ row }) => formatNumber(row.original.total),
  }),
]);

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
  // "tipo:slug" (ex.: "tool:qr-code"); "" para todas.
  const [item, setItem] = useState("");

  const { data, isLoading } = useSWR(
    access.state === "allowed" ? buildUrl(days, item) : null,
    (path: string) => requestAPI<UsageReport>(path),
    SWR_OPTIONS,
  );

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const items = (data?.by_item ?? []).flatMap((usageItem) => {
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
  });
  const average = data ? data.total / data.period_days : 0;
  const selectedLabel = item ? getItemLabel(item) : ALL_ITEMS;
  // Enquanto os números carregam, a lista só tem a opção escolhida.
  const itemKeys =
    items.length > 0 || !item ? items.map(({ key }) => key) : [item];
  const itemOptions = [
    { value: "", label: "Todas" },
    ...itemKeys
      .map((key) => ({ value: key, label: getItemLabel(key) }))
      .sort((a, b) => a.label.localeCompare(b.label, "pt-BR")),
  ];

  return (
    <AdminShell
      icon={ChartColumn}
      title="Uso do site"
      intro="Acessos às ferramentas e aplicações, sem identificar usuários. Um acesso é contado uma vez por ferramenta a cada sessão do navegador, e o histórico começa na data da primeira contagem. Certidões, usuários e cartas do Pokémon TCG Pocket vêm direto do banco e têm todo o histórico."
    >
      <div className="mb-6 flex gap-4 max-sm:flex-col">
        <FilterSelect
          label="Período"
          options={PERIODS}
          value={days}
          onChange={setDays}
        />
        <FilterSelect
          label="Ferramenta ou aplicação"
          options={itemOptions}
          value={item}
          onChange={setItem}
        />
      </div>

      {isLoading && (
        <div role="status" className="grid gap-6">
          <span className="sr-only">Carregando números de uso...</span>
          <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
            {STAT_SKELETONS.map((key) => (
              <Skeleton key={key} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-80" />
        </div>
      )}

      {!isLoading && !data && (
        <Empty className="border" role="status">
          <EmptyDescription>
            Não foi possível carregar os números de uso.
          </EmptyDescription>
        </Empty>
      )}

      {data && (
        <div className="grid gap-6">
          <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
            <StatCard
              icon={MousePointerClick}
              label="Acessos no período"
              value={formatNumber(data.total)}
              hint={selectedLabel}
            />
            <StatCard
              icon={CalendarDays}
              label="Média de acessos por dia"
              value={average.toLocaleString("pt-BR", {
                maximumFractionDigits: 1,
              })}
              hint={selectedLabel}
            />
            <StatCard
              icon={FileText}
              label="Certidões emitidas no período"
              value={formatNumber(data.certificates.period_total)}
              hint={`${formatNumber(data.certificates.current_month)} neste mês`}
            />
            <StatCard
              icon={Users}
              label="Usuários cadastrados"
              value={formatNumber(data.users.total)}
              hint={`${formatNumber(data.users.new_in_period)} no período`}
            />
            <StatCard
              icon={UserRound}
              label="Fichas de personagem criadas no período"
              value={formatNumber(data.characters.period_total)}
              hint={`${formatNumber(data.characters.current_month)} neste mês`}
            />
            <StatCard
              icon={Layers}
              label="Cartas do Pokémon TCG Pocket marcadas"
              value={formatNumber(data.pocket.cards_total)}
              hint={`por ${formatNumber(data.pocket.users_total)} usuário(s)`}
            />
          </div>

          <ChartCard
            title="Certidões emitidas por mês"
            description="Últimos 12 meses"
            label="Certidões"
            byMonth={data.certificates.by_month}
          />
          <ChartCard
            title="Fichas de personagem criadas por mês"
            description="Últimos 12 meses, de quem tem conta e de visitantes"
            label="Fichas"
            byMonth={data.characters.by_month}
          />
          <ChartCard
            title="Acessos por mês"
            description={`Últimos 12 meses, ${selectedLabel}`}
            label="Acessos"
            byMonth={data.usage_by_month}
          />

          <NumbersCard
            title="Por ferramenta e aplicação"
            description="Acessos no período escolhido"
          >
            <BarList items={items} formatValue={formatNumber} />
          </NumbersCard>
        </div>
      )}

      {/* Só se esconde com o erro, para manter a ordem e as colunas escolhidas. */}
      <div className="mt-6" hidden={!isLoading && !data}>
        <DataTable
          title="Por dia"
          columns={columns}
          records={data?.by_day}
          isLoading={isLoading}
          getRowId={({ day }) => day}
        />
      </div>
    </AdminShell>
  );
}

function getItemLabel(key: string) {
  const [kind, slug] = key.split(":");
  return resolveUsageItem({ kind: kind!, slug: slug! })?.title ?? key;
}

function ChartCard({
  title,
  description,
  label,
  byMonth,
}: {
  title: string;
  description: string;
  label: string;
  byMonth: Parameters<typeof toMonthlyBars>[0];
}) {
  return (
    <NumbersCard title={title} description={description}>
      <MonthlyChart
        title={title}
        label={label}
        items={toMonthlyBars(byMonth)}
      />
    </NumbersCard>
  );
}

function NumbersCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-lg">{title}</h2>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export default UsageAdminPage;

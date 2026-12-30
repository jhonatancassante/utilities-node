"use client";

// Painel público com números agregados de uso. Mostra só o que tem dados
// reais; se nada puder ser exibido (ou a API falhar), a seção some.
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import useSWR from "swr";

import BarList from "@/components/BarList";
import StatCard from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import requestAPI, { type UsageOverview } from "@/lib/client/api.ts";
import {
  getUsageViewModel,
  resolveUsageItem,
} from "@/lib/client/usage-panel.ts";

export const USAGE_SUMMARY_PATH = "/api/v1/usage/summary";

const SWR_OPTIONS = Object.freeze({
  revalidateOnFocus: false,
  shouldRetryOnError: false,
});

// A biblioteca do gráfico é grande: só é baixada quando há o que desenhar.
const MonthlyChart = dynamic(() => import("@/components/MonthlyChart"), {
  ssr: false,
  loading: () => <Skeleton className="h-55 w-full" />,
});

const STATS_CLASS =
  "mb-4 grid grid-cols-[repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-4";
const CHARTS_CLASS =
  "grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-4";

function UsagePanel() {
  const { data, error } = useSWR<UsageOverview>(
    USAGE_SUMMARY_PATH,
    requestAPI,
    SWR_OPTIONS,
  );

  if (error) {
    return null;
  }

  if (!data) {
    return (
      <UsageSection>
        <div role="status">
          <span className="sr-only">Carregando os números de uso...</span>
          <div className={STATS_CLASS}>
            {[1, 2, 3, 4].map((key) => (
              <Skeleton key={key} className="h-27" />
            ))}
          </div>
          <div className={CHARTS_CLASS}>
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
          </div>
        </div>
      </UsageSection>
    );
  }

  const view = getUsageViewModel(data, resolveUsageItem);

  if (!view.hasAnything) {
    return null;
  }

  return (
    <UsageSection>
      {view.stats.length > 0 && (
        <ul className={STATS_CLASS}>
          {view.stats.map(({ key, ...stat }) => (
            <li key={key}>
              <StatCard {...stat} />
            </li>
          ))}
        </ul>
      )}

      <div className={CHARTS_CLASS}>
        {view.certificates && (
          <ChartCard title="Certidões emitidas por mês">
            <MonthlyChart
              title="Certidões emitidas por mês"
              label="Certidões"
              items={view.certificates}
            />
          </ChartCard>
        )}

        {view.topUsage && (
          <ChartCard
            title={`Mais usadas nos últimos ${data.top_usage.period_days} dias`}
          >
            <BarList
              items={view.topUsage}
              formatValue={(value) =>
                `${value.toLocaleString("pt-BR")} ${value === 1 ? "acesso" : "acessos"}`
              }
            />
          </ChartCard>
        )}
      </div>
    </UsageSection>
  );
}

function UsageSection({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="usage-title">
      <h2 id="usage-title" className="text-2xl max-sm:text-xl">
        Como o site está sendo usado
      </h2>
      <p className="mt-1.5 mb-5 text-md text-muted-foreground">
        Números agregados, sem identificar ninguém.
      </p>
      {children}
    </section>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3 className="text-base">{title}</h3>
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export default UsagePanel;

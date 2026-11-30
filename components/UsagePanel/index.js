// components/UsagePanel/index.js
// Painel público com números agregados de uso. Mostra só o que tem dados
// reais; se nada puder ser exibido (ou a API falhar), a seção some.
import useSWR from "swr";

import BarList from "@/components/BarList";
import MonthlyBars from "@/components/MonthlyBars";
import StatCard from "@/components/StatCard";
import { getEntertainmentAppBySlug } from "@/configs/entertainment.js";
import { getToolBySlug } from "@/configs/tools.js";
import requestAPI from "@/lib/client/api.js";
import { getUsageViewModel } from "@/lib/client/usage-panel.js";
import styles from "./index.module.css";

export const USAGE_SUMMARY_PATH = "/api/v1/usage/summary";

const SWR_OPTIONS = Object.freeze({
  revalidateOnFocus: false,
  shouldRetryOnError: false,
});

function resolveItem({ kind, slug }) {
  return kind === "tool"
    ? getToolBySlug(slug)
    : getEntertainmentAppBySlug(slug);
}

function UsagePanel() {
  const { data } = useSWR(USAGE_SUMMARY_PATH, requestAPI, SWR_OPTIONS);

  if (!data) {
    return null;
  }

  const view = getUsageViewModel(data, resolveItem);

  if (!view.hasAnything) {
    return null;
  }

  return (
    <section className={styles.section} aria-labelledby="usage-title">
      <div className={styles.heading}>
        <span className={styles.eyebrow}>Em números</span>
        <h2 id="usage-title">Como o site está sendo usado</h2>
        <p>Números agregados, sem identificar ninguém.</p>
      </div>

      {view.stats.length > 0 && (
        <ul className={styles.stats}>
          {view.stats.map((stat) => (
            <li key={stat.key}>
              <StatCard {...stat} />
            </li>
          ))}
        </ul>
      )}

      <div className={styles.charts}>
        {view.certificates && (
          <div className={styles.chartCard}>
            <h3>Certidões emitidas por mês</h3>
            <MonthlyBars
              items={view.certificates}
              ariaLabel="Certidões emitidas por mês"
            />
          </div>
        )}

        {view.topUsage && (
          <div className={styles.chartCard}>
            <h3>Mais usadas nos últimos {data.top_usage.period_days} dias</h3>
            <BarList
              items={view.topUsage}
              formatValue={(value) =>
                `${value.toLocaleString("pt-BR")} ${value === 1 ? "acesso" : "acessos"}`
              }
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default UsagePanel;

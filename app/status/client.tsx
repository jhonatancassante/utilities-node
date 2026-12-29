"use client";

import { useRouter } from "next/navigation";
import useSWR from "swr";
import AdminBackButton from "@/components/AdminBackButton";
import Layout from "@/components/Layout";
import site from "@/configs/site.ts";
import type { StatusReport } from "@/lib/client/api.ts";
import { goBack } from "@/lib/client/navigation.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

const REFRESH_INTERVAL_IN_MILLISECONDS = 5 * 1000; // 5 segundos

async function fetchAPI(key: string): Promise<StatusReport> {
  const response = await fetch(key);
  if (!response.ok) {
    throw new Error("Erro ao carregar dados da API");
  }
  return await response.json();
}

function StatusPage() {
  const router = useRouter();
  const { isLoading, data, error } = useSWR<StatusReport, Error>(
    "/api/v1/status",
    fetchAPI,
    {
      refreshInterval: REFRESH_INTERVAL_IN_MILLISECONDS,
    },
  );
  const isWarning = isLoading;

  const statusBadgeText = error
    ? "ERRO NO SISTEMA"
    : isWarning
      ? "CARREGANDO..."
      : "SISTEMA OPERACIONAL";
  const statusBadgeClass = error
    ? styles.badgeError
    : isWarning
      ? styles.badgeWarning
      : styles.badgeSuccess;

  return (
    <Layout>
      <main id="content" tabIndex={-1} className={shared.container}>
        <section className={`${shared.card} ${styles.card}`}>
          <AdminBackButton
            label="Voltar à página anterior"
            onClick={() => goBack(router)}
          />

          <div className={styles.header}>
            <h1>Status do sistema</h1>
            <span className={`${shared.badge} ${statusBadgeClass}`}>
              {statusBadgeText}
            </span>
          </div>

          <UpdatedAt
            isLoading={isLoading}
            error={error}
            data={data?.updated_at}
          />

          <DatabaseStatus
            isLoading={isLoading}
            error={error}
            data={data?.dependencies?.database}
          />

          <small>{site.name} · Atualização automática a cada 5s</small>
        </section>
      </main>
    </Layout>
  );
}

export default StatusPage;

type MetricProps<Data> = { isLoading: boolean; error?: Error; data?: Data };

function UpdatedAt({ isLoading, error, data }: MetricProps<string>) {
  let updatedAtText = "Carregando...";

  if (error) {
    updatedAtText = "Falha ao obter última atualização";
  } else if (!isLoading && data) {
    updatedAtText = new Date(data).toLocaleString("pt-BR");
  }

  return (
    <p className={styles.secondaryText}>
      <strong>Última atualização:</strong> {updatedAtText}
    </p>
  );
}

const STATUS = {
  success: {
    tag: styles.tagSuccess,
    badge: styles.valueBadgeSuccess,
    label: "OK",
  },
  warning: {
    tag: styles.tagWarning,
    badge: styles.valueBadgeWarning,
    label: "ATENÇÃO",
  },
  error: {
    tag: styles.tagError,
    badge: styles.valueBadgeError,
    label: "FALHA",
  },
};

const hasValue = <Value,>(value: Value): value is NonNullable<Value> =>
  value !== null && value !== undefined;

function MetricRow({
  title,
  value,
  isWarning = false,
}: {
  title: string;
  value?: string | number;
  isWarning?: boolean;
}) {
  const status = !hasValue(value) ? "error" : isWarning ? "warning" : "success";
  const { tag, badge, label } = STATUS[status];

  return (
    <div className={styles.metricRow}>
      <span>
        <span className={tag}>{label}</span>
        <strong>{title}</strong>
      </span>
      <span className={`${styles.valueBadge} ${badge}`}>
        {hasValue(value) ? value : "N/A"}
      </span>
    </div>
  );
}

function DatabaseStatus({
  isLoading,
  error,
  data,
}: MetricProps<StatusReport["dependencies"]["database"]>) {
  const {
    version,
    max_connections: max,
    opened_connections: opened,
  } = data ?? {};
  const isHighLoad = hasValue(opened) && hasValue(max) && opened / max > 0.8;

  if (error) {
    return (
      <div className={styles.metricsBoxError}>
        <p>Não foi possível conectar ao banco de dados.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.metricsBox}>
        <div className={styles.progress}>
          <div className={styles.progressBar}></div>
        </div>
        <p style={{ textAlign: "center", margin: 0 }}>
          Carregando métricas do banco de dados...
        </p>
      </div>
    );
  }

  return (
    <div className={styles.metricsBox}>
      <div className={styles.metricsBoxTitle}>
        <strong>Banco de dados</strong>
      </div>

      {version && <MetricRow title="Versão" value={version} />}
      <MetricRow title="Máximo de conexões" value={max} />
      <MetricRow
        title="Conexões abertas"
        value={opened}
        isWarning={isHighLoad}
      />
    </div>
  );
}

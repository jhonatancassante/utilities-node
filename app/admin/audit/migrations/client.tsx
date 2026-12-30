"use client";

import { useEffect, useState } from "react";
import { Database } from "lucide-react";

import AdminAuditShell from "@/components/AdminAuditShell";
import AccessFallback from "@/components/AccessFallback";
import DataTable from "@/components/legacy/DataTable";
import useSortableData from "@/hooks/use-sortable-data.ts";
import StatusMessage from "@/components/StatusMessage";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import { formatDateTime } from "@/lib/client/format.ts";
import requestAPI, { type MigrationEventItem } from "@/lib/client/api.ts";
import styles from "./page.module.css";

export default function AdminMigrationAuditPage() {
  const access = useAccessGate({
    checks: [featureCheck("read:audit")],
  });
  const { user, isLoading } = access;
  const [migrations, setMigrations] = useState<MigrationEventItem[]>([]);
  const [isLoadingMigrations, setIsLoadingMigrations] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (isLoading || !user?.features?.includes("read:audit")) {
      return undefined;
    }

    let active = true;

    async function loadMigrations() {
      setIsLoadingMigrations(true);

      try {
        const result = await requestAPI<MigrationEventItem[]>(
          "/api/v1/admin/audit/migrations",
        );

        if (active) {
          setMigrations(result);
        }
      } catch (requestError) {
        if (active) {
          setFeedback({
            ...feedbackFromError(requestError),
          });
        }
      } finally {
        if (active) {
          setIsLoadingMigrations(false);
        }
      }
    }

    loadMigrations();

    return () => {
      active = false;
    };
  }, [isLoading, user]);

  const sort = useSortableData(migrations);

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <AdminAuditShell
      icon={Database}
      heading="Migrations executadas"
      intro="Histórico das migrations registradas pelo node-pg-migrate no banco de dados atual."
    >
      <section className={styles.summary} aria-label="Resumo do histórico">
        <div>
          <strong>{isLoadingMigrations ? "..." : migrations.length}</strong>
          <span>Migrations registradas</span>
        </div>
      </section>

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
        records={sort.sortedRecords}
        loading={isLoadingMigrations}
        loadingMessage="Consultando o histórico..."
        emptyMessage={
          feedback
            ? "Não foi possível carregar os registros de migrations."
            : "Ainda não há migrations registradas neste banco de dados."
        }
        columns={[
          { key: "id", label: "ID" },
          {
            key: "name",
            label: "Migration",
            render: (migration) => <strong>{migration.name}</strong>,
          },
          {
            key: "run_on",
            label: "Executada em",
            render: (migration) => formatDateTime(migration.run_on),
          },
        ]}
        sort={sort}
        caption="Migrations executadas"
      />

      <p className={styles.footnote}>
        Os registros são lidos diretamente da tabela pgmigrations. A listagem
        representa o histórico mantido pelo banco consultado e não identifica o
        usuário que iniciou cada execução.
      </p>
    </AdminAuditShell>
  );
}

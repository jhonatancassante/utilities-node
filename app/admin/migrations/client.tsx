"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  CircleCheck,
  Database,
  Play,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import BusyButton from "@/components/BusyButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatCard from "@/components/StatCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";
import requestAPI, {
  APIError,
  type PendingMigration,
} from "@/lib/client/api.ts";

const ENVIRONMENT_LABELS: Record<string, string> = {
  development: "Desenvolvimento",
  production: "Produção",
  test: "Testes",
};

const MIGRATIONS_PATH = "/api/v1/migrations";

function AdminMigrationsPage() {
  const access = useAccessGate({
    checks: [adminSectionCheck("migrations")],
  });
  const [action, setAction] = useState<"refresh" | "run" | null>(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  // A lista na tela pode não valer mais: a última consulta depois dela falhou.
  const [isOutdated, setIsOutdated] = useState(false);
  const {
    data: pendingMigrations = [],
    error,
    isLoading,
    mutate,
  } = useSWR(
    access.state === "allowed" ? MIGRATIONS_PATH : null,
    (path: string) => requestAPI<PendingMigration[]>(path),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );
  const hasLoadError = Boolean(error) || isOutdated;
  const isBusy = isLoading || action !== null;

  async function reload() {
    try {
      const migrations = await requestAPI<PendingMigration[]>(MIGRATIONS_PATH);
      setIsOutdated(false);
      await mutate(migrations, { revalidate: false });
      return migrations;
    } catch (reloadError) {
      setIsOutdated(true);
      throw reloadError;
    }
  }

  async function handleRefresh() {
    setAction("refresh");

    try {
      const migrations = await reload();
      showSuccess(
        migrations.length
          ? "Verificação concluída. Há migrations pendentes."
          : "Verificação concluída. O banco está atualizado.",
      );
    } catch (refreshError) {
      showError(refreshError);
    } finally {
      setAction(null);
    }
  }

  async function handleRun() {
    setAction("run");

    try {
      showSuccess(await runMigrations(pendingMigrations, reload));
    } catch (runError) {
      showError(runError);
    } finally {
      setAction(null);
    }
  }

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const canRun = access.user.features.includes("create:migration");
  const databaseState = hasLoadError
    ? "Indisponível"
    : pendingMigrations.length === 0
      ? "Em dia"
      : "Ação necessária";

  return (
    <AdminShell
      icon={Database}
      title="Gerenciar migrations"
      intro="Consulte as alterações de banco de dados disponíveis no código e aplique as migrations pendentes no ambiente atual."
    >
      <div className="mb-6 grid grid-cols-3 gap-4 max-md:grid-cols-1">
        <StatCard
          label="Migrations pendentes"
          value={
            isLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : hasLoadError ? (
              "—"
            ) : (
              pendingMigrations.length
            )
          }
        />
        <StatCard
          label="Estado da base de dados"
          value={isLoading ? <Skeleton className="h-8 w-24" /> : databaseState}
        />
        <StatCard
          label="Ambiente da aplicação"
          value={
            ENVIRONMENT_LABELS[process.env.NODE_ENV ?? ""] ?? "Desconhecido"
          }
          hint="Vem da configuração de execução. Não identifica o banco de dados."
        />
      </div>

      <section>
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <h2 className="mr-auto text-lg">Migrations pendentes</h2>
          <BusyButton
            variant="outline"
            icon={RefreshCw}
            isBusy={action === "refresh"}
            busyLabel="Verificando..."
            disabled={isBusy}
            onClick={handleRefresh}
          >
            Verificar pendências
          </BusyButton>
          {canRun && (
            <BusyButton
              icon={Play}
              isBusy={action === "run"}
              busyLabel="Executando..."
              disabled={
                isBusy || hasLoadError || pendingMigrations.length === 0
              }
              onClick={() => setIsConfirmationOpen(true)}
            >
              Executar migrations
            </BusyButton>
          )}
        </div>

        {isLoading ? (
          <Skeleton className="h-32" />
        ) : hasLoadError || pendingMigrations.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                {hasLoadError ? <TriangleAlert /> : <CircleCheck />}
              </EmptyMedia>
              <EmptyDescription>
                {hasLoadError
                  ? "Não foi possível consultar o estado das migrations."
                  : "Nenhuma migration pendente. O banco está atualizado."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ItemGroup className="gap-2.5">
            {pendingMigrations.map(({ name, path }) => (
              <Item key={path} variant="outline" size="sm" role="listitem">
                <ItemContent className="wrap-anywhere">
                  <ItemTitle>{name}</ItemTitle>
                  <ItemDescription className="line-clamp-none">
                    <code className="text-xs">{path}</code>
                  </ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        )}
      </section>

      <Alert variant="warning" className="mt-6">
        <TriangleAlert />
        <AlertDescription>
          A execução altera o banco de dados do ambiente conectado. Faça backup
          antes de aplicar alterações e não encerre a operação enquanto ela
          estiver em andamento.
        </AlertDescription>
      </Alert>

      <ConfirmDialog
        open={isConfirmationOpen}
        onOpenChange={setIsConfirmationOpen}
        title={`Executar ${pendingMigrations.length} migration(s)?`}
        confirmLabel="Executar migrations"
        onConfirm={handleRun}
      >
        Essa operação pode alterar estruturas e dados do ambiente conectado.
        Certifique-se de que existe um backup recente antes de continuar.
      </ConfirmDialog>
    </AdminShell>
  );
}

// Executa as pendentes e consulta de novo o banco, que é quem diz o que de fato mudou.
// Devolve a mensagem de sucesso ou lança o erro que a tela mostra.
async function runMigrations(
  before: PendingMigration[],
  reload: () => Promise<PendingMigration[]>,
) {
  let applied: PendingMigration[];

  try {
    applied = await requestAPI<PendingMigration[]>(MIGRATIONS_PATH, {
      method: "POST",
    });
  } catch (error) {
    const { message, action, statusCode = 500 } = error as APIError;
    const after = await reload().catch(() => {
      throw new APIError({
        statusCode,
        message:
          "A execução não foi confirmada e não foi possível consultar novamente o estado do banco. O resultado é indeterminado.",
        action:
          "Não tente executar novamente até que a conexão com o banco seja restabelecida e as migrations sejam verificadas.",
      });
    });
    const pending = after.map(({ name }) => name);
    const noLongerPending = before
      .map(({ name }) => name)
      .filter((name) => !pending.includes(name));

    if (noLongerPending.length > 0) {
      throw new APIError({
        statusCode,
        message: `A execução foi interrompida. Deixaram de constar como pendentes: ${noLongerPending.join(", ")}. Ainda pendentes: ${pending.join(", ") || "nenhuma"}.`,
        action:
          "O estado foi consultado novamente. Confira a lista atual antes de qualquer nova tentativa.",
      });
    }
    throw new APIError({
      statusCode,
      message,
      action:
        action ?? "Verifique o estado do banco antes de tentar novamente.",
    });
  }

  await reload().catch(() => {
    throw new APIError({
      statusCode: 500,
      message:
        "A API confirmou a execução, mas não foi possível consultar o estado atual das migrations.",
      action:
        "Não repita a operação antes de verificar o estado do banco de dados.",
    });
  });

  return applied.length > 0
    ? `${applied.length} migration(s) aplicada(s) com sucesso.`
    : "Não havia migrations pendentes para executar.";
}

export default AdminMigrationsPage;

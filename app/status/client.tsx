"use client";

import { useRouter } from "next/navigation";
import useSWR from "swr";

import AdminBackButton from "@/components/AdminBackButton";
import Container from "@/components/Container";
import Layout from "@/components/Layout";
import ErrorAlert from "@/components/ErrorAlert";
import PageCard from "@/components/PageCard";
import ServicesStatus, { useServicesReport } from "@/components/ServicesStatus";
import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import site from "@/configs/site.ts";
import type { StatusReport } from "@/lib/client/api.ts";
import { goBack } from "@/lib/client/navigation.ts";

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
  const { isLoading, data, error } = useSWR("/api/v1/status", fetchAPI, {
    refreshInterval: REFRESH_INTERVAL_IN_MILLISECONDS,
  });
  const { data: servicesReport } = useServicesReport();
  const hasServiceDown = Object.values(servicesReport?.services ?? {}).some(
    (service) => !service.is_available,
  );
  const badge = error
    ? ({ label: "Fora do ar", variant: "destructive" } as const)
    : isLoading
      ? ({ label: "Verificando...", variant: "secondary" } as const)
      : hasServiceDown
        ? ({ label: "Funcionando em parte", variant: "warning" } as const)
        : ({ label: "Funcionando", variant: "success" } as const);

  return (
    <Layout>
      <Container>
        <div className="grid w-full max-w-155 gap-6">
          <PageCard>
            <AdminBackButton
              label="Voltar à página anterior"
              onClick={() => goBack(router)}
            />

            <div className="text-center">
              {/* Espaço para o botão de voltar, que flutua sobre o canto do cartão. */}
              <h1 className="mb-5 px-13 text-4xl leading-tight max-sm:text-3xl">
                Status do sistema
              </h1>
              <Badge
                variant={badge.variant}
                className="mb-4.5 h-7 px-3 font-mono"
              >
                {badge.label}
              </Badge>
            </div>

            <p className="mb-6 text-center text-md leading-relaxed text-muted-foreground">
              <strong>Última atualização:</strong>{" "}
              {error
                ? "Falha ao obter última atualização"
                : data
                  ? new Date(data.updated_at).toLocaleString("pt-BR")
                  : "Carregando..."}
            </p>

            {error ? (
              <ErrorAlert>
                Não foi possível conectar ao banco de dados.
              </ErrorAlert>
            ) : (
              <DatabaseStatus data={data?.dependencies.database} />
            )}

            <small className="mt-6 block text-center font-mono text-xs text-muted-foreground">
              {site.name}: atualização automática a cada 5s
            </small>
          </PageCard>
          <ServicesStatus />
        </div>
      </Container>
    </Layout>
  );
}

// Sem `data`, os números ainda estão carregando.
function DatabaseStatus({
  data,
}: {
  data?: StatusReport["dependencies"]["database"];
}) {
  const isNearLimit =
    data && data.opened_connections / data.max_connections > 0.8;
  const metrics = [
    { title: "Versão", value: data?.version },
    { title: "Máximo de conexões", value: data?.max_connections },
    {
      title: "Conexões abertas",
      value: data?.opened_connections,
      isWarning: isNearLimit,
    },
    // A versão só vem para quem pode ver.
  ].filter(({ value }) => !data || value !== undefined);

  return (
    <section aria-labelledby="database-heading">
      <h2 id="database-heading" className="mb-3 text-center text-lg">
        Banco de dados
      </h2>
      <ItemGroup>
        {metrics.map(({ title, value, isWarning }) => (
          <Item key={title} variant="muted" size="sm" role="listitem">
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
            </ItemContent>
            <ItemActions>
              {value === undefined ? (
                <Skeleton className="h-5 w-14" />
              ) : (
                <Badge variant={isWarning ? "warning" : "success"}>
                  {isWarning && "Atenção: "}
                  {value}
                </Badge>
              )}
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </section>
  );
}

export default StatusPage;

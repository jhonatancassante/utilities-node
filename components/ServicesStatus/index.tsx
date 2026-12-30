"use client";

import useSWR, {
  unstable_serialize,
  useSWRConfig,
  type SWRConfiguration,
} from "swr";
import { LoaderCircle, RefreshCw } from "lucide-react";

import PageCard from "@/components/PageCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.ts";
import {
  fetchServiceInfo,
  getServiceUrl,
} from "@/features/markitdown/lib/markitdown-client.ts";
import useUser from "@/hooks/use-user.ts";
import requestAPI, { type ServicesReport } from "@/lib/client/api.ts";

type ServiceStatus = ServicesReport["services"]["email"];
type Service = {
  id: string;
  name: string;
  usage: string;
  // Sem `check`, quem verifica é o servidor, em /api/v1/status/services.
  check?: () => Promise<unknown>;
};

const SERVICES_KEY = "/api/v1/status/services";
const BROWSER_SERVICES_KEY = "browser-services";
const BROWSER_TIMEOUT_IN_MILLISECONDS = 10 * 1000; // 10 segundos
// O MarkItDown fica desligado sem uso e demora para ligar.
const MARKITDOWN_TIMEOUT_IN_MILLISECONDS = 30 * 1000; // 30 segundos

// Uma vez ao abrir a página e depois só pelo botão.
const SWR_OPTIONS: SWRConfiguration = {
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  revalidateIfStale: false,
  shouldRetryOnError: false,
};

const SERVER_SERVICES: Service[] = [
  {
    id: "email",
    name: "E-mail",
    usage: "Cadastro, código de acesso e recuperação de senha",
  },
  { id: "cloudinary", name: "Cloudinary", usage: "Fotos de perfil" },
  {
    id: "pocketdecks",
    name: "PocketDecks",
    usage: "Cartas novas da coleção Pokémon",
  },
  {
    id: "scryfall",
    name: "Scryfall",
    usage: "Criador de Aventuras de Magic",
  },
];
const ADDRESS_SERVICES: Service[] = [
  {
    id: "viacep",
    name: "ViaCEP",
    usage: "Endereço pelo CEP, no gerador de AR",
    check: () => requestService("https://viacep.com.br/ws/01001000/json/"),
  },
  {
    id: "ibge",
    name: "IBGE",
    usage: "Listas de UF e cidade, no gerador de AR",
    check: () =>
      requestService(
        "https://servicodados.ibge.gov.br/api/v1/localidades/estados/SP",
      ),
  },
];
const MARKITDOWN_SERVICE: Service = {
  id: "markitdown",
  name: "MarkItDown",
  usage: "Conversor de arquivos para Markdown",
  check: async () => {
    const baseUrl = getServiceUrl();
    if (!baseUrl) {
      throw new Error("Não está configurado no site.");
    }

    await fetchServiceInfo({
      baseUrl,
      signal: AbortSignal.timeout(MARKITDOWN_TIMEOUT_IN_MILLISECONDS),
    });
  },
};

async function requestService(url: string) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(BROWSER_TIMEOUT_IN_MILLISECONDS),
  });

  if (!response.ok) {
    throw new Error(`A verificação falhou (HTTP ${response.status}).`);
  }
}

// Nunca falha: o erro vira a situação do serviço.
async function checkInBrowser(service: Service): Promise<ServiceStatus> {
  const startedAt = performance.now();
  let reason: string | null = null;

  try {
    await service.check!();
  } catch (error) {
    const { name, message } = error as Error;
    reason =
      name === "TimeoutError"
        ? "Não respondeu a tempo."
        : name === "TypeError"
          ? "O navegador não conseguiu se conectar."
          : message;
  }

  return {
    is_available: !reason,
    response_time_in_milliseconds: Math.round(performance.now() - startedAt),
    reason,
  };
}

export function useServicesReport() {
  return useSWR(
    SERVICES_KEY,
    (path) => requestAPI<ServicesReport>(path),
    SWR_OPTIONS,
  );
}

// Serviços de fora do site: os do servidor e os que o navegador usa direto.
function ServicesStatus() {
  const { user, isLoading: isLoadingUser } = useUser();
  const { cache, mutate } = useSWRConfig();
  const { data, error, isValidating } = useServicesReport();
  const canReadAll = Boolean(user?.features.includes("read:status:all"));
  // A visita de quem não converte não liga o MarkItDown.
  const canCheckMarkItDown =
    canReadAll || Boolean(user?.features.includes(MARKITDOWN_FEATURE));

  // Quem ainda está sendo verificado não é consultado de novo.
  function handleRefresh() {
    mutate(
      (key) =>
        (key === SERVICES_KEY ||
          (Array.isArray(key) && key[0] === BROWSER_SERVICES_KEY)) &&
        !cache.get(unstable_serialize(key))?.isValidating,
    );
  }

  return (
    <PageCard>
      <div className="mb-5 text-center">
        <h2 id="services-heading" className="mb-2 text-lg">
          Serviços de fora do site
        </h2>
        <p className="text-sm text-muted-foreground" role="status">
          {error
            ? "Não foi possível verificar os serviços do servidor."
            : data
              ? `Verificados pelo servidor em ${new Date(data.updated_at).toLocaleString("pt-BR")}`
              : "Verificando..."}
        </p>
      </div>
      <ItemGroup className="gap-2.5" aria-labelledby="services-heading">
        {SERVER_SERVICES.map((service) => (
          <ServiceItem
            key={service.id}
            service={service}
            status={
              data?.services[service.id as keyof ServicesReport["services"]]
            }
            isUnknown={Boolean(error)}
            canReadAll={canReadAll}
          />
        ))}
        {ADDRESS_SERVICES.map((service) => (
          <BrowserServiceItem
            key={service.id}
            service={service}
            canReadAll={canReadAll}
          />
        ))}
        <BrowserServiceItem
          service={MARKITDOWN_SERVICE}
          canReadAll={canReadAll}
          idleLabel={
            isLoadingUser || canCheckMarkItDown
              ? undefined
              : "Liga quando alguém usa"
          }
          isWaiting={isLoadingUser}
        />
      </ItemGroup>
      <Button
        variant="outline"
        className="mx-auto mt-5"
        onClick={handleRefresh}
        disabled={isValidating}
        focusableWhenDisabled
      >
        {isValidating ? (
          <LoaderCircle className="animate-spin" />
        ) : (
          <RefreshCw />
        )}
        Verificar de novo
      </Button>
      <small className="mt-3 block text-center text-xs text-muted-foreground">
        O servidor repete a verificação dele no máximo a cada 5 minutos.
      </small>
    </PageCard>
  );
}

function BrowserServiceItem({
  service,
  canReadAll,
  idleLabel,
  isWaiting = false,
}: {
  service: Service;
  canReadAll: boolean;
  idleLabel?: string;
  isWaiting?: boolean;
}) {
  const { data, isValidating } = useSWR(
    isWaiting || idleLabel ? null : [BROWSER_SERVICES_KEY, service.id],
    () => checkInBrowser(service),
    SWR_OPTIONS,
  );

  return (
    <ServiceItem
      service={service}
      status={isValidating ? undefined : data}
      canReadAll={canReadAll}
      idleLabel={idleLabel}
    />
  );
}

// Sem `status`, a verificação ainda está em andamento.
function ServiceItem({
  service,
  status,
  isUnknown = false,
  canReadAll,
  idleLabel,
}: {
  service: Service;
  status?: ServiceStatus;
  isUnknown?: boolean;
  canReadAll: boolean;
  idleLabel?: string;
}) {
  return (
    <Item variant="muted" size="sm" role="listitem">
      <ItemContent className="min-w-0">
        <ItemTitle>{service.name}</ItemTitle>
        <ItemDescription className="line-clamp-none">
          {service.usage}
        </ItemDescription>
        {canReadAll && status && (
          <ItemDescription className="line-clamp-none">
            {status.response_time_in_milliseconds} ms
            {status.reason && `. ${status.reason}`}
          </ItemDescription>
        )}
      </ItemContent>
      <ItemActions>
        {idleLabel || isUnknown ? (
          <Badge variant="outline">{idleLabel ?? "Sem resposta"}</Badge>
        ) : !status ? (
          <Skeleton className="h-5 w-24" />
        ) : (
          <Badge variant={status.is_available ? "success" : "destructive"}>
            {status.is_available ? "Funcionando" : "Fora do ar"}
          </Badge>
        )}
      </ItemActions>
    </Item>
  );
}

export default ServicesStatus;

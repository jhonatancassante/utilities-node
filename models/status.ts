import {
  SCRYFALL_CHECK_URL,
  SCRYFALL_HEADERS,
} from "@/features/mtg-adventure-creator/lib/scryfall.ts";
import { POCKETDECKS_EXPANSIONS_URL } from "@/features/pokemon-pocket/lib/pocketdecks.ts";
import database from "@/infra/database.ts";
import email from "@/infra/email.ts";
import { checkConnection as checkCloudinary } from "@/lib/server/cloudinary.ts";
import { createTtlCache } from "@/lib/server/ttl-cache.ts";

const SERVICE_TIMEOUT_IN_MILLISECONDS = 5 * 1000; // 5 segundos
const SERVICES_CACHE_IN_MILLISECONDS = 5 * 60 * 1000; // 5 minutos

type DatabaseStatus = {
  version?: string;
  max_connections: number;
  opened_connections: number;
};

// `version` só sai para quem tem `read:status:all`.
export type StatusSummary = {
  updated_at: string;
  dependencies: { database: DatabaseStatus };
};

// `response_time_in_milliseconds` e `reason` só saem para quem tem `read:status:all`.
export type ServiceStatus = {
  is_available: boolean;
  response_time_in_milliseconds?: number;
  reason?: string | null;
};
export type ServicesSummary = {
  updated_at: string;
  services: Record<
    "email" | "cloudinary" | "pocketdecks" | "scryfall",
    ServiceStatus
  >;
};

async function getDatabaseStatus() {
  const databaseStatus = await runSelectQuery();

  return databaseStatus;

  async function runSelectQuery() {
    const results = await database.query<DatabaseStatus>({
      text: `
        SELECT
          current_setting('server_version') AS version,
          current_setting('max_connections')::int AS max_connections,
          (
            SELECT
              COUNT(*)::int
            FROM
              pg_stat_activity
            WHERE
              datname = current_database()
          ) AS opened_connections
      ;`,
    });

    return results.rows[0]!;
  }
}

// A rota é pública: a memória evita que ela vire uma forma de disparar pedidos
// aos serviços. A falha também fica guardada.
const servicesCache = createTtlCache<ServicesSummary>({
  ttlInMilliseconds: SERVICES_CACHE_IN_MILLISECONDS,
});

function getServicesStatus() {
  return servicesCache.get(async () => {
    const [emailStatus, cloudinary, pocketdecks, scryfall] = await Promise.all([
      checkService(email.checkConnection),
      checkService(checkCloudinary),
      checkService(() =>
        requestService(POCKETDECKS_EXPANSIONS_URL, { method: "HEAD" }),
      ),
      checkService(() =>
        requestService(SCRYFALL_CHECK_URL, { headers: SCRYFALL_HEADERS }),
      ),
    ]);

    return {
      updated_at: new Date().toISOString(),
      services: { email: emailStatus, cloudinary, pocketdecks, scryfall },
    };
  });
}

export async function requestService(url: string, options: RequestInit) {
  const response = await fetch(url, {
    ...options,
    cache: "no-store",
    signal: AbortSignal.timeout(SERVICE_TIMEOUT_IN_MILLISECONDS),
  });

  if (!response.ok) {
    throw Object.assign(new Error(), { code: `HTTP ${response.status}` });
  }
}

// Nunca falha: o erro vira a situação do serviço.
export async function checkService(
  check: () => Promise<void>,
  timeoutInMilliseconds = SERVICE_TIMEOUT_IN_MILLISECONDS,
): Promise<Required<ServiceStatus>> {
  const startedAt = performance.now();
  const getResponseTime = () => Math.round(performance.now() - startedAt);
  let timeoutId;

  try {
    await Promise.race([
      check(),
      new Promise((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new DOMException("", "TimeoutError")),
          timeoutInMilliseconds,
        );
      }),
    ]);

    return {
      is_available: true,
      response_time_in_milliseconds: getResponseTime(),
      reason: null,
    };
  } catch (error) {
    return {
      is_available: false,
      response_time_in_milliseconds: getResponseTime(),
      reason: describeFailure(error),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

// Só o tipo e o código da falha: a mensagem original pode trazer credenciais.
function describeFailure(error: unknown) {
  const {
    name,
    code,
    cause,
    error: details,
  } = (error ?? {}) as {
    name?: string;
    code?: string;
    cause?: { code?: string };
    error?: { http_code?: number }; // formato do Cloudinary
  };

  if (name === "TimeoutError") {
    return "Não respondeu a tempo.";
  }

  if (name === "ConfigurationError") {
    return "Não está configurado no servidor.";
  }

  const failureCode =
    code ?? cause?.code ?? (details?.http_code && `HTTP ${details.http_code}`);

  return failureCode
    ? `A verificação falhou (${failureCode}).`
    : "A verificação falhou.";
}

const status = { getDatabaseStatus, getServicesStatus };

export default status;

// Cliente do conversor de arquivos para Markdown. Executa no navegador e fala
// com dois lados: o site (cota e tíquete de envio, só para usuários
// autorizados) e o serviço MarkItDown (services/markitdown), que recebe o
// arquivo com o tíquete e devolve o Markdown.
import requestAPI, { type MarkdownQuotaItem } from "@/lib/client/api.ts";

export type ServiceInfo = { maxUploadMb: number; extensions: string[] };
export type ConvertedFile = {
  filename: string;
  title: string | null;
  markdown: string;
};
export type UploadTicket = {
  ticket: string;
  expires_at: string;
  max_bytes: number;
  quota: MarkdownQuotaItem;
};

// Endereço do serviço, sem barra final. Vazio quando não configurado.
export function getServiceUrl(
  value = process.env.NEXT_PUBLIC_MARKITDOWN_API_URL,
) {
  return (value || "").trim().replace(/\/+$/, "");
}

// Troca a extensão do arquivo por `.md` (ou acrescenta, se não tiver).
export function getMarkdownFilename(filename: string) {
  const name = (filename || "").split(/[\\/]/).pop() || "arquivo";
  const withoutExtension = name.replace(/(?<=.)\.[^./\\]+$/, "");

  return `${withoutExtension || "arquivo"}.md`;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1).replace(".", ",")} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

async function readErrorMessage(response: Response, fallback: string) {
  try {
    const body = await response.json();

    if (typeof body?.detail === "string" && body.detail) {
      return body.detail;
    }
  } catch {
    // Corpo sem JSON: usa a mensagem padrão.
  }

  return fallback;
}

// Consulta `/health`: limite de tamanho e extensões aceitas.
export async function fetchServiceInfo({
  baseUrl,
  fetchImpl = fetch,
  signal,
}: {
  baseUrl: string;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}): Promise<ServiceInfo> {
  const response = await fetchImpl(`${baseUrl}/health`, { signal });

  if (!response.ok) {
    throw new Error("O serviço de conversão não respondeu.");
  }

  const body = await response.json();

  return {
    maxUploadMb: Number(body.maxUploadMb) || 0,
    extensions: Array.isArray(body.extensions) ? body.extensions : [],
  };
}

// O serviço não chegou a usar o tíquete: a cota já reservada vale para uma nova
// tentativa com o mesmo arquivo.
function keepTicket(error: Error) {
  return Object.assign(error, { ticketUnused: true });
}

// Envia o arquivo para conversão.
export async function convertFile({
  baseUrl,
  file,
  ticket,
  fetchImpl = fetch,
  signal,
}: {
  baseUrl: string;
  file: File;
  ticket: string;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}): Promise<ConvertedFile> {
  const body = new FormData();
  body.append("file", file, file.name);

  let response: Response;

  try {
    response = await fetchImpl(`${baseUrl}/convert`, {
      method: "POST",
      headers: { Authorization: `Bearer ${ticket}` },
      body,
      signal,
    });
  } catch (error) {
    if ((error as Error)?.name === "AbortError") {
      throw error;
    }

    throw keepTicket(
      new Error(
        "Não foi possível falar com o serviço de conversão. Verifique sua conexão e tente novamente.",
        { cause: error },
      ),
    );
  }

  if (!response.ok) {
    const error = new Error(
      await readErrorMessage(
        response,
        "Não foi possível converter este arquivo.",
      ),
    );

    throw response.status === 503 ? keepTicket(error) : error;
  }

  return response.json();
}

// Estado da cota mensal e dos limites (só para usuários autorizados).
export function fetchQuota({ signal }: { signal?: AbortSignal } = {}) {
  return requestAPI<MarkdownQuotaItem>("/api/v1/markitdown/quota", { signal });
}

// Pede ao site o tíquete de envio; o site confere a permissão e reserva a
// cota do mês antes de liberar o envio ao serviço.
export function requestUploadTicket({
  filename,
  size,
  signal,
}: {
  filename: string;
  size: number;
  signal?: AbortSignal;
}) {
  return requestAPI<UploadTicket>("/api/v1/markitdown/tickets", {
    method: "POST",
    body: JSON.stringify({ filename, size }),
    signal,
  });
}

// Tíquete que sobrou de uma tentativa sem sucesso, se ainda serve ao arquivo.
export function findUnusedTicket<
  Ticket extends { filename: string; max_bytes: number; expires_at: string },
>(ticket: Ticket | null, file: { name: string; size: number }) {
  return ticket &&
    ticket.filename === file.name &&
    ticket.max_bytes === file.size &&
    new Date(ticket.expires_at) > new Date()
    ? ticket
    : null;
}

// Texto de um erro do site (mensagem + ação sugerida).
export function describeApiError(
  error: { message?: string; action?: string } | null | undefined,
) {
  return [error?.message, error?.action].filter(Boolean).join(" ");
}

// Data de renovação da cota, por extenso, no fuso de São Paulo.
// Ex.: "1º de janeiro de 2027".
export function formatResetDate(isoDate: string) {
  const text = new Date(isoDate).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return text.replace(/^1 de/, "1º de");
}

// Percentual da cota já usado (0 a 100).
export function getQuotaUsagePercent(
  quota: Pick<MarkdownQuotaItem, "used_bytes" | "limit_bytes"> | null,
) {
  if (!quota?.limit_bytes) {
    return 0;
  }

  return Math.min(
    Math.round((quota.used_bytes / quota.limit_bytes) * 100),
    100,
  );
}

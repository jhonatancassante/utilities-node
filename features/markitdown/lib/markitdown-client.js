// features/markitdown/lib/markitdown-client.js
// Cliente do conversor de arquivos para Markdown. Executa no navegador e fala
// com dois lados: o site (cota e tíquete de envio, só para usuários
// autorizados) e o serviço MarkItDown (services/markitdown), que recebe o
// arquivo com o tíquete e devolve o Markdown.
import requestAPI from "@/lib/client/api.js";

/**
 * Endereço do serviço, sem barra final. Vazio quando não configurado.
 * @param {string | undefined} [value]
 */
export function getServiceUrl(
  value = process.env.NEXT_PUBLIC_MARKITDOWN_API_URL,
) {
  return (value || "").trim().replace(/\/+$/, "");
}

/**
 * Troca a extensão do arquivo por `.md` (ou acrescenta, se não tiver).
 * @param {string} filename
 */
export function getMarkdownFilename(filename) {
  const name = (filename || "").split(/[\\/]/).pop() || "arquivo";
  const withoutExtension = name.replace(/(?<=.)\.[^./\\]+$/, "");

  return `${withoutExtension || "arquivo"}.md`;
}

/**
 * @param {number} bytes
 */
export function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1).replace(".", ",")} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

async function readErrorMessage(response, fallback) {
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

/**
 * Consulta `/health`: limite de tamanho e extensões aceitas.
 *
 * @param {{ baseUrl: string, fetchImpl?: typeof fetch, signal?: AbortSignal }} options
 * @returns {Promise<{ maxUploadMb: number, extensions: string[] }>}
 */
export async function fetchServiceInfo({ baseUrl, fetchImpl = fetch, signal }) {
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
function keepTicket(error) {
  return Object.assign(error, { ticketUnused: true });
}

/**
 * Envia o arquivo para conversão.
 *
 * @param {{
 *   baseUrl: string,
 *   file: File,
 *   ticket: string,
 *   fetchImpl?: typeof fetch,
 *   signal?: AbortSignal,
 * }} options
 * @returns {Promise<{ filename: string, title: string | null, markdown: string }>}
 */
export async function convertFile({
  baseUrl,
  file,
  ticket,
  fetchImpl = fetch,
  signal,
}) {
  const body = new FormData();
  body.append("file", file, file.name);

  let response;

  try {
    response = await fetchImpl(`${baseUrl}/convert`, {
      method: "POST",
      headers: { Authorization: `Bearer ${ticket}` },
      body,
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") {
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

/**
 * Estado da cota mensal e dos limites (só para usuários autorizados).
 *
 * @returns {Promise<{
 *   month: string,
 *   limit_bytes: number,
 *   used_bytes: number,
 *   remaining_bytes: number,
 *   files_count: number,
 *   max_file_bytes: number,
 *   available_file_bytes: number,
 *   is_available: boolean,
 *   resets_at: string,
 *   extensions: string[],
 * }>}
 */
export function fetchQuota({ signal } = {}) {
  return requestAPI("/api/v1/markitdown/quota", { signal });
}

/**
 * Pede ao site o tíquete de envio; o site confere a permissão e reserva a
 * cota do mês antes de liberar o envio ao serviço.
 *
 * @param {{ filename: string, size: number, signal?: AbortSignal }} options
 */
export function requestUploadTicket({ filename, size, signal }) {
  return requestAPI("/api/v1/markitdown/tickets", {
    method: "POST",
    body: JSON.stringify({ filename, size }),
    signal,
  });
}

/**
 * Tíquete que sobrou de uma tentativa sem sucesso, se ainda serve ao arquivo.
 *
 * @param {{ filename: string, max_bytes: number, expires_at: string } | null} ticket
 * @param {{ name: string, size: number }} file
 */
export function findUnusedTicket(ticket, file) {
  return ticket &&
    ticket.filename === file.name &&
    ticket.max_bytes === file.size &&
    new Date(ticket.expires_at) > new Date()
    ? ticket
    : null;
}

/**
 * Texto de um erro do site (mensagem + ação sugerida).
 *
 * @param {{ message?: string, action?: string }} error
 */
export function describeApiError(error) {
  return [error?.message, error?.action].filter(Boolean).join(" ");
}

/**
 * Data de renovação da cota, por extenso, no fuso de São Paulo.
 * Ex.: "1º de janeiro de 2027".
 *
 * @param {string} isoDate
 */
export function formatResetDate(isoDate) {
  const text = new Date(isoDate).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return text.replace(/^1 de/, "1º de");
}

/**
 * Percentual da cota já usado (0 a 100).
 *
 * @param {{ used_bytes: number, limit_bytes: number }} quota
 */
export function getQuotaUsagePercent(quota) {
  if (!quota?.limit_bytes) {
    return 0;
  }

  return Math.min(
    Math.round((quota.used_bytes / quota.limit_bytes) * 100),
    100,
  );
}

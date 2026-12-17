// features/markitdown/lib/markitdown-client.js
// Cliente do serviço MarkItDown (services/markitdown): envia o arquivo e
// devolve o Markdown. Executa no navegador.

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

/**
 * Envia o arquivo para conversão.
 *
 * @param {{
 *   baseUrl: string,
 *   file: File,
 *   fetchImpl?: typeof fetch,
 *   signal?: AbortSignal,
 * }} options
 * @returns {Promise<{ filename: string, title: string | null, markdown: string }>}
 */
export async function convertFile({
  baseUrl,
  file,
  fetchImpl = fetch,
  signal,
}) {
  const body = new FormData();
  body.append("file", file, file.name);

  let response;

  try {
    response = await fetchImpl(`${baseUrl}/convert`, {
      method: "POST",
      body,
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Não foi possível falar com o serviço de conversão. Verifique sua conexão e tente novamente.",
      { cause: error },
    );
  }

  if (!response.ok) {
    throw new Error(
      await readErrorMessage(
        response,
        "Não foi possível converter este arquivo.",
      ),
    );
  }

  return response.json();
}

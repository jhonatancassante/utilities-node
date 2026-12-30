// Limites do conversor de arquivos para Markdown (ferramenta `markitdown`).
// O serviço Python (services/markitdown) tem os mesmos valores nas variáveis
// `MAX_UPLOAD_MB` e `SUPPORTED_EXTENSIONS`; mantenha os dois lados iguais.

export const MARKITDOWN_FEATURE = "create:markdown_conversion";

const MEGABYTE = 1024 * 1024;

// Maior arquivo aceito em uma conversão. Acima de 32 MiB o Cloud Run só aceita
// a requisição com HTTP/2 de ponta a ponta (veja services/markitdown/README.md).
export const MAX_FILE_MB = 100;
export const MAX_FILE_BYTES = MAX_FILE_MB * MEGABYTE;

// Cota mensal, somando o tamanho de todos os arquivos enviados no mês. O padrão
// (800 MB) deixa folga sob o 1 GiB/mês gratuito de saída de rede do Cloud Run
// na América do Norte, que é o limite gratuito mais fácil de atingir.
export const DEFAULT_MONTHLY_QUOTA_MB = 800;

// Validade do tíquete de envio emitido pelo site e conferido pelo serviço.
export const TICKET_TTL_IN_SECONDS = 10 * 60; // 10 minutos

export const SUPPORTED_EXTENSIONS: readonly string[] = Object.freeze([
  ".pdf",
  ".docx",
  ".pptx",
  ".xlsx",
  ".xls",
  ".csv",
  ".json",
  ".xml",
  ".html",
  ".htm",
  ".txt",
  ".md",
  ".markdown",
  ".epub",
  ".msg",
  ".zip",
  ".ipynb",
  ".rss",
  ".atom",
]);

export function getMonthlyQuotaBytes(
  value = process.env.MARKITDOWN_MONTHLY_QUOTA_MB,
) {
  const megabytes = Number.parseInt(String(value), 10);

  return (
    (Number.isInteger(megabytes) && megabytes > 0
      ? megabytes
      : DEFAULT_MONTHLY_QUOTA_MB) * MEGABYTE
  );
}

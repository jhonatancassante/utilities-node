// Regras do conversor de arquivos para Markdown: validação do pedido de envio,
// cota mensal compartilhada (tabela markitdown_monthly_usage) e emissão do
// tíquete que o serviço de conversão exige. A cota é global (soma de todos os
// usuários) e renova sozinha: cada mês tem a sua linha, então no dia 1º (fuso
// de São Paulo) o consumo volta a zero sem nenhuma rotina agendada.
import database from "@/infra/database.ts";
import { QuotaExceededError, ValidationError } from "@/infra/errors.ts";
import {
  MAX_FILE_BYTES,
  SUPPORTED_EXTENSIONS,
  TICKET_TTL_IN_SECONDS,
  getMonthlyQuotaBytes,
} from "@/configs/markitdown.ts";
import { createTicket } from "@/lib/server/markitdown-ticket.ts";

const TIME_ZONE = "America/Sao_Paulo";
const MEGABYTE = 1024 * 1024;
const MONTH_START = `date_trunc('month', now() AT TIME ZONE '${TIME_ZONE}')::date`;

export type MarkdownQuota = {
  month: string;
  limit_bytes: number;
  used_bytes: number;
  remaining_bytes: number;
  files_count: number;
  max_file_bytes: number;
  available_file_bytes: number;
  is_available: boolean;
  resets_at: string;
  extensions: string[];
};

// `bytes_used` é `bigint`: o `pg` devolve como texto.
type QuotaRow = {
  month: string;
  bytes_used: string;
  files_count: number;
  resets_at: Date;
};

type UploadRequest = { filename?: unknown; size?: unknown };

function formatMegabytes(bytes: number) {
  return `${(bytes / MEGABYTE).toFixed(1).replace(".", ",")} MB`;
}

function getExtension(filename: string) {
  const match = /(?<=.)\.[^./\\]+$/.exec(filename);

  return match ? match[0].toLowerCase() : "";
}

function validateUploadRequest(inputValues?: UploadRequest) {
  const { filename, size } = inputValues ?? {};
  const baseName =
    typeof filename === "string" ? filename.split(/[\\/]/).pop()!.trim() : "";

  if (!baseName || baseName.length > 255) {
    throw new ValidationError({
      message: "O nome do arquivo informado não é válido.",
      action: "Envie o nome do arquivo em `filename`, com até 255 caracteres.",
    });
  }

  if (typeof size !== "number" || !Number.isInteger(size) || size <= 0) {
    throw new ValidationError({
      message: "O tamanho do arquivo informado não é válido.",
      action: "Envie em `size` o tamanho do arquivo em bytes (maior que zero).",
    });
  }

  const extension = getExtension(baseName);

  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    throw new ValidationError({
      message: "Este tipo de arquivo não é suportado pelo conversor.",
      action: `Envie um arquivo com uma destas extensões: ${SUPPORTED_EXTENSIONS.join(", ")}.`,
    });
  }

  if (size > MAX_FILE_BYTES) {
    throw new ValidationError({
      message: `O arquivo excede o limite de ${MAX_FILE_BYTES / MEGABYTE} MB por conversão.`,
      action: "Envie um arquivo menor.",
    });
  }

  return { size, extension };
}

async function getQuotaStatus(): Promise<MarkdownQuota> {
  const row = await runSelectQuery();
  const limitBytes = getMonthlyQuotaBytes();
  const usedBytes = Number(row.bytes_used);
  const remainingBytes = Math.max(limitBytes - usedBytes, 0);

  return {
    month: row.month,
    limit_bytes: limitBytes,
    used_bytes: usedBytes,
    remaining_bytes: remainingBytes,
    files_count: Number(row.files_count),
    max_file_bytes: MAX_FILE_BYTES,
    available_file_bytes: Math.min(MAX_FILE_BYTES, remainingBytes),
    is_available: remainingBytes > 0,
    resets_at: row.resets_at.toISOString(),
    extensions: [...SUPPORTED_EXTENSIONS],
  };

  async function runSelectQuery() {
    const results = await database.query<QuotaRow>({
      text: `
        SELECT
          to_char(${MONTH_START}, 'YYYY-MM') AS month,
          COALESCE(
            (
              SELECT
                bytes_used
              FROM
                markitdown_monthly_usage
              WHERE
                month = ${MONTH_START}
            ),
            0
          ) AS bytes_used,
          COALESCE(
            (
              SELECT
                files_count
              FROM
                markitdown_monthly_usage
              WHERE
                month = ${MONTH_START}
            ),
            0
          ) AS files_count,
          (
            (
              date_trunc('month', now() AT TIME ZONE '${TIME_ZONE}') + INTERVAL '1 month'
            ) AT TIME ZONE '${TIME_ZONE}'
          ) AS resets_at
      ;`,
    });

    return results.rows[0]!;
  }
}

// Reserva `size` bytes da cota do mês de forma atômica: o UPDATE só acontece se
// ainda couber, então duas requisições simultâneas nunca estouram o limite.
async function reserveQuota(size: number) {
  const limitBytes = getMonthlyQuotaBytes();

  await runInsertQuery();
  const hasQuota = await runUpdateQuery(size, limitBytes);

  if (hasQuota) {
    return;
  }

  const status = await getQuotaStatus();
  const secondsUntilReset = Math.max(
    Math.ceil((new Date(status.resets_at).getTime() - Date.now()) / 1000),
    1,
  );
  const resetDate = new Date(status.resets_at).toLocaleDateString("pt-BR", {
    timeZone: TIME_ZONE,
  });

  throw new QuotaExceededError({
    message: status.is_available
      ? `O arquivo (${formatMegabytes(size)}) é maior que a cota restante do mês (${formatMegabytes(status.remaining_bytes)}).`
      : "A cota mensal do conversor foi atingida.",
    action: status.is_available
      ? "Envie um arquivo menor ou aguarde a renovação da cota."
      : `O conversor volta a funcionar em ${resetDate}, quando a cota é renovada.`,
    retryAfterSeconds: secondsUntilReset,
  });

  async function runInsertQuery() {
    await database.query({
      text: `
        INSERT INTO
          markitdown_monthly_usage (month, bytes_used, files_count)
        VALUES
          (${MONTH_START}, 0, 0)
        ON CONFLICT (month) DO NOTHING
      ;`,
    });
  }

  async function runUpdateQuery(size: number, limitBytes: number) {
    const results = await database.query({
      text: `
        UPDATE
          markitdown_monthly_usage
        SET
          bytes_used = bytes_used + $1,
          files_count = files_count + 1
        WHERE
          month = ${MONTH_START}
          AND bytes_used + $1 <= $2
      ;`,
      values: [size, limitBytes],
    });

    return results.rowCount! > 0;
  }
}

async function createUploadTicket(
  user: { id: string },
  inputValues?: UploadRequest,
) {
  const { size, extension } = validateUploadRequest(inputValues);

  // Antes da reserva: sem o segredo configurado, o erro não consome a cota.
  const { token, expiresAt } = createTicket({
    userId: user.id,
    maxBytes: size,
    extension,
    ttlInSeconds: TICKET_TTL_IN_SECONDS,
  });

  await reserveQuota(size);

  return {
    ticket: token,
    expires_at: new Date(expiresAt * 1000).toISOString(),
    max_bytes: size,
    quota: await getQuotaStatus(),
  };
}

const markitdown = {
  getQuotaStatus,
  createUploadTicket,
  validateUploadRequest,
};

export default markitdown;

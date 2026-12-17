// lib/server/markitdown-ticket.js
// Tíquete de envio do conversor de arquivos: o site o emite depois de conferir
// a permissão e reservar a cota; o serviço Python (services/markitdown) o
// confere antes de aceitar o arquivo. Formato: `<payload>.<assinatura>`, ambos
// em base64url, com assinatura HMAC-SHA256 usando o segredo compartilhado
// `MARKITDOWN_SIGNING_SECRET`.
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

import { ConfigurationError } from "@/infra/errors.js";

const MIN_SECRET_LENGTH = 32;
const VERSION = 1;

function getSecret(value = process.env.MARKITDOWN_SIGNING_SECRET) {
  if (!value || value.length < MIN_SECRET_LENGTH) {
    throw new ConfigurationError({
      message: "O segredo de assinatura do conversor não está configurado.",
      action: `Defina MARKITDOWN_SIGNING_SECRET com pelo menos ${MIN_SECRET_LENGTH} caracteres, igual ao do serviço de conversão.`,
    });
  }

  return value;
}

function sign(encodedPayload, secret) {
  return createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

/**
 * @param {{ userId: string, maxBytes: number, extension: string, ttlSeconds: number }} input
 * @param {{ secret?: string, now?: number }} [options]
 */
export function createTicket(
  { userId, maxBytes, extension, ttlSeconds },
  { secret, now = Date.now() } = {},
) {
  const expiresAt = Math.floor(now / 1000) + ttlSeconds;
  const payload = {
    v: VERSION,
    sub: userId,
    max: maxBytes,
    ext: extension,
    exp: expiresAt,
    jti: randomUUID(),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const signature = sign(encodedPayload, getSecret(secret));

  return { token: `${encodedPayload}.${signature}`, expiresAt };
}

/**
 * Confere assinatura e validade. Devolve o conteúdo ou `null` se inválido.
 * (O serviço Python faz a mesma conferência; esta função serve aos testes.)
 */
export function verifyTicket(token, { secret, now = Date.now() } = {}) {
  if (typeof token !== "string") {
    return null;
  }

  const [encodedPayload, signature, ...rest] = token.split(".");

  if (!encodedPayload || !signature || rest.length > 0) {
    return null;
  }

  const expected = Buffer.from(sign(encodedPayload, getSecret(secret)));
  const received = Buffer.from(signature);

  if (
    expected.length !== received.length ||
    !timingSafeEqual(expected, received)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    );

    if (payload.v !== VERSION || payload.exp * 1000 <= now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

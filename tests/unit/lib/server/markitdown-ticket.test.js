import { ConfigurationError } from "@/infra/errors.js";
import { createTicket, verifyTicket } from "@/lib/server/markitdown-ticket.js";

const secret =
  "um-segredo" + "-de-teste-com" + "-mais-de-" + "32" + "-caracteres";
const input = {
  userId: "user-1",
  maxBytes: 1024,
  extension: ".pdf",
  ttlInSeconds: 600,
};

describe("lib/server/markitdown-ticket.js", () => {
  describe(".createTicket()", () => {
    test("Com segredo válido", () => {
      const { token, expiresAt } = createTicket(input, {
        secret,
        now: 1000000,
      });

      expect(token).toMatch(/^[\w-]+\.[\w-]+$/);
      expect(expiresAt).toBe(1000 + 600);
    });

    test("Sem segredo configurado", () => {
      expect(() => createTicket(input, { secret: "cur" + "to" })).toThrow(
        ConfigurationError,
      );
    });

    test("Duas emissões iguais geram tíquetes diferentes", () => {
      const first = createTicket(input, { secret }).token;
      const second = createTicket(input, { secret }).token;

      expect(first).not.toBe(second);
    });
  });

  describe(".verifyTicket()", () => {
    test("Tíquete válido", () => {
      const { token } = createTicket(input, { secret, now: 1000000 });

      expect(verifyTicket(token, { secret, now: 1000000 })).toEqual({
        v: 1,
        sub: "user-1",
        max: 1024,
        ext: ".pdf",
        exp: 1600,
        jti: expect.any(String),
      });
    });

    test("Tíquete expirado", () => {
      const { token } = createTicket(input, { secret, now: 1000000 });

      expect(verifyTicket(token, { secret, now: 1600000 })).toBeNull();
    });

    test("Assinado com outro segredo", () => {
      const { token } = createTicket(input, { secret });

      expect(
        verifyTicket(token, {
          secret:
            "outro-" + "segredo" + "-de-teste-com-" + "32" + "-caracteres!",
        }),
      ).toBeNull();
    });

    test("Conteúdo adulterado", () => {
      const { token } = createTicket(input, { secret });
      const [, signature] = token.split(".");
      const forged = Buffer.from(
        JSON.stringify({
          v: 1,
          sub: "user-1",
          max: 999999999,
          ext: ".pdf",
          exp: 9999999999,
        }),
      ).toString("base64url");

      expect(verifyTicket(`${forged}.${signature}`, { secret })).toBeNull();
    });

    test("Valor que não é texto", () => {
      expect(verifyTicket(undefined, { secret })).toBeNull();
      expect(verifyTicket("sem-ponto", { secret })).toBeNull();
      expect(verifyTicket("a.b.c", { secret })).toBeNull();
    });
  });
});

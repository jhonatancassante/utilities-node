import {
  InternalServerError,
  QuotaExceededError,
  ServiceError,
  ValidationError,
} from "@/infra/errors.js";

describe("infra/errors.js", () => {
  describe("ValidationError", () => {
    test("Com mensagem e ação próprias, o JSON não inclui a causa", () => {
      const cause = new Error("detalhe interno");
      const error = new ValidationError({
        message: "Mensagem própria.",
        action: "Ação própria.",
        cause,
      });

      expect(error).toBeInstanceOf(Error);
      expect(error.cause).toBe(cause);
      expect(error.toJSON()).toEqual({
        name: "ValidationError",
        message: "Mensagem própria.",
        action: "Ação própria.",
        status_code: 400,
      });
    });

    test("Sem parâmetros, usa a mensagem e a ação padrão", () => {
      expect(new ValidationError().toJSON()).toEqual({
        name: "ValidationError",
        message: "Um erro de validação ocorreu.",
        action: "Ajuste os dados enviados e tente novamente.",
        status_code: 400,
      });
    });
  });

  describe("InternalServerError", () => {
    test("Mantém o status do erro original, ou 500 quando não há", () => {
      expect(new InternalServerError({ statusCode: 503 }).statusCode).toBe(503);
      expect(new InternalServerError({}).statusCode).toBe(500);
    });
  });

  describe("ServiceError", () => {
    test("Guarda o contexto para o log, sem expor no JSON", () => {
      const error = new ServiceError({ context: { to: "a@b.com" } });

      expect(error.context).toEqual({ to: "a@b.com" });
      expect(JSON.stringify(error)).not.toContain("a@b.com");
    });
  });

  describe("QuotaExceededError", () => {
    test("Guarda o tempo de espera fora do JSON público", () => {
      const error = new QuotaExceededError({ retryAfterSeconds: 120 });

      expect(error.retryAfterSeconds).toBe(120);
      expect(error.toJSON()).not.toHaveProperty("retryAfterSeconds");
    });
  });
});

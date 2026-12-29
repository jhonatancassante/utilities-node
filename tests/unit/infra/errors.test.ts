import { InternalServerError, ServiceError } from "@/infra/errors.ts";

describe("infra/errors.ts", () => {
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
});

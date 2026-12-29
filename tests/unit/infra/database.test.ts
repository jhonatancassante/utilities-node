import { jest } from "@jest/globals";

import database from "@/infra/database.ts";
import { ConfigurationError, ServiceError } from "@/infra/errors.ts";

describe("infra/database.ts", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe(".query()", () => {
    test("Sem DATABASE_URL em produção, a causa é um ConfigurationError", async () => {
      jest.replaceProperty(process, "env", { NODE_ENV: "production" });

      const error = await database
        .query(
          `
        SELECT
          1
      ;`,
        )
        .catch((e) => e);

      expect(error).toBeInstanceOf(ServiceError);
      expect(error.cause).toBeInstanceOf(ConfigurationError);
      expect(error.cause.message).toBe(
        "DATABASE_URL não definida (ambiente: production).",
      );
      expect(error.cause.action).toBe(
        "Defina a variável de ambiente DATABASE_URL no servidor.",
      );
    });
  });
});

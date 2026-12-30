import { jest } from "@jest/globals";
import type { QueryResult } from "pg";

import database from "@/infra/database.ts";
import { ConfigurationError } from "@/infra/errors.ts";
import markitdown from "@/models/markitdown.ts";

describe("models/markitdown.ts", () => {
  describe(".createUploadTicket()", () => {
    const { MARKITDOWN_SIGNING_SECRET: originalSecret } = process.env;

    afterEach(() => {
      process.env.MARKITDOWN_SIGNING_SECRET = originalSecret;
      jest.restoreAllMocks();
    });

    test("Sem o segredo configurado, não consome a cota do mês", async () => {
      process.env.MARKITDOWN_SIGNING_SECRET = "";
      const querySpy = jest
        .spyOn(database, "query")
        .mockResolvedValue({ rows: [], rowCount: 1 } as unknown as QueryResult);

      await expect(
        markitdown.createUploadTicket(
          { id: "user-1" },
          { filename: "a.pdf", size: 10 },
        ),
      ).rejects.toThrow(ConfigurationError);
      expect(querySpy).not.toHaveBeenCalled();
    });
  });
});

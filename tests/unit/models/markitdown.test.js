import { jest } from "@jest/globals";

import database from "@/infra/database.js";
import { ConfigurationError } from "@/infra/errors.js";
import markitdown from "@/models/markitdown.js";

describe("models/markitdown.js", () => {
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
        .mockResolvedValue({ rows: [], rowCount: 1 });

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

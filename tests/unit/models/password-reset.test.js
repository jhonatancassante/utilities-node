import { jest } from "@jest/globals";

import database from "@/infra/database.js";
import email from "@/infra/email.js";
import { ServiceError } from "@/infra/errors.js";
import passwordReset from "@/models/password-reset.js";
import user from "@/models/user.js";

describe("models/password-reset.js", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe(".requestByEmail()", () => {
    test("Com falha no envio do e-mail, registra o erro sem revelar a conta", async () => {
      const failure = new ServiceError({
        message: "Não foi possível enviar o e-mail.",
      });
      const token = { id: "token-1" };
      jest.spyOn(user, "findOneByEmail").mockResolvedValue({
        id: "user-1",
        username: "usuario",
        email: "conta@example.com",
        features: ["create:session"],
      });
      jest
        .spyOn(database, "query")
        .mockResolvedValue({ rowCount: 0, rows: [] });
      jest.spyOn(database, "transaction").mockResolvedValue(token);
      jest.spyOn(email, "send").mockRejectedValue(failure);
      const log = jest.spyOn(console, "error").mockImplementation(() => {});

      await expect(
        passwordReset.requestByEmail("conta@example.com"),
      ).resolves.toBe(token);
      expect(log).toHaveBeenCalledWith(failure);
    });
  });
});

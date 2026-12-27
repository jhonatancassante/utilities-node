import { jest } from "@jest/globals";

import database from "@/infra/database.js";
import email from "@/infra/email.js";
import webserver from "@/infra/webserver.js";
import { ForbiddenError, NotFoundError } from "@/infra/errors.js";
import { DEFAULT_ROLE_ID, ESSENTIAL_FEATURES } from "@/configs/features.js";
import activation from "@/models/activation.js";
import user from "@/models/user.js";

function mockQuery(rows) {
  return jest
    .spyOn(database, "query")
    .mockResolvedValue({ rows, rowCount: rows.length });
}

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("models/activation.js", () => {
  describe(".create()", () => {
    test("Cria token que expira em 15 minutos", async () => {
      jest.useFakeTimers({ now: new Date("2026-01-01T10:00:00.000Z") });
      const querySpy = mockQuery([{ id: "t1" }]);

      await activation.create("user-1");

      const [query] = querySpy.mock.calls[0];
      expect(query.values).toEqual([
        "user-1",
        new Date("2026-01-01T10:15:00.000Z"),
      ]);
    });
  });

  describe(".findOneValidById()", () => {
    test("Ignora tokens expirados ou já usados", async () => {
      const tokenId = "11111111-1111-4111-8111-111111111111";
      const querySpy = mockQuery([{ id: tokenId }]);

      await activation.findOneValidById(tokenId);

      const [query] = querySpy.mock.calls[0];
      expect(query.text).toContain("expires_at > NOW()");
      expect(query.text).toContain("used_at IS NULL");
    });

    test("Token que não é UUID lança NotFoundError sem consultar o banco", async () => {
      const querySpy = mockQuery([]);

      await expect(activation.findOneValidById("t1")).rejects.toThrow(
        NotFoundError,
      );
      expect(querySpy).not.toHaveBeenCalled();
    });

    test("Sem resultado lança NotFoundError", async () => {
      const querySpy = mockQuery([]);

      await expect(
        activation.findOneValidById("11111111-1111-4111-8111-111111111111"),
      ).rejects.toThrow(NotFoundError);
      expect(querySpy).toHaveBeenCalledTimes(1);
    });
  });

  describe(".sendEmailToUser()", () => {
    test("Envia o link de ativação com o id do token", async () => {
      const sendSpy = jest.spyOn(email, "send").mockResolvedValue();

      await activation.sendEmailToUser(
        { username: "joao", email: "joao@example.com" },
        { id: "token-123" },
      );

      const [mail] = sendSpy.mock.calls[0];
      expect(mail.to).toBe("joao@example.com");
      expect(mail.text).toContain("Olá joao,");
      expect(mail.text).toContain(
        `${webserver.origin}/signup/activate/token-123`,
      );
    });
  });

  describe(".activateUserByUserId()", () => {
    test("Libera as features de usuário ativo", async () => {
      jest.spyOn(user, "findOneById").mockResolvedValue({
        id: "user-1",
        features: ["read:activation_token"],
      });
      const querySpy = jest.spyOn(database, "query").mockResolvedValue({});

      await activation.activateUserByUserId("user-1");

      expect(querySpy.mock.calls[0][0].values).toEqual([
        "user-1",
        ESSENTIAL_FEATURES,
        DEFAULT_ROLE_ID,
      ]);
    });

    test("Com usuário já ativo lança ForbiddenError", async () => {
      jest.spyOn(user, "findOneById").mockResolvedValue({
        id: "user-1",
        features: ["create:session", "read:session", "update:user"],
      });
      const querySpy = jest.spyOn(database, "query");

      await expect(activation.activateUserByUserId("user-1")).rejects.toThrow(
        ForbiddenError,
      );
      expect(querySpy).not.toHaveBeenCalled();
    });
  });
});

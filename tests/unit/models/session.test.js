import crypto from "node:crypto";

import { jest } from "@jest/globals";

import database from "@/infra/database.js";
import {
  BannedUserError,
  TimedOutUserError,
  UnauthorizedError,
} from "@/infra/errors.js";
import session from "@/models/session.js";

function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

function mockQuery(rows) {
  return jest
    .spyOn(database, "query")
    .mockResolvedValue({ rows, rowCount: rows.length });
}

function mockTransaction(query) {
  jest
    .spyOn(database, "transaction")
    .mockImplementation(async (callback) => callback({ query }));
}

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("models/session.js", () => {
  describe(".create()", () => {
    test("Gera token hexadecimal de 96 caracteres e expira em 30 dias", async () => {
      jest.useFakeTimers({ now: new Date("2026-01-01T00:00:00.000Z") });
      const querySpy = jest.fn().mockResolvedValue({
        rows: [{ id: "s1", banned_at: null }],
        rowCount: 1,
      });
      mockTransaction(querySpy);

      const { token } = await session.create("user-1");

      const [query] = querySpy.mock.calls.at(-1);
      const [storedToken, userId, expiresAt] = query.values;
      expect(token).toMatch(/^[0-9a-f]{96}$/);
      expect(storedToken).toBe(sha256(token));
      expect(userId).toBe("user-1");
      expect(expiresAt).toEqual(new Date("2026-01-31T00:00:00.000Z"));
    });

    test.each([
      ["banido", { banned_at: new Date() }, BannedUserError],
      ["suspenso", { timeout_active: true }, TimedOutUserError],
    ])("Rejeita a criação de sessão para usuário %s", async (_, row, error) => {
      const querySpy = jest
        .fn()
        .mockResolvedValue({ rows: [row], rowCount: 1 });
      mockTransaction(querySpy);

      await expect(session.create("user-1")).rejects.toBeInstanceOf(error);

      expect(querySpy).toHaveBeenCalledTimes(1);
    });

    test("Gera tokens diferentes a cada chamada", async () => {
      const querySpy = jest.fn().mockResolvedValue({
        rows: [{ id: "s1", banned_at: null }],
        rowCount: 1,
      });
      mockTransaction(querySpy);

      await session.create("user-1");
      await session.create("user-1");

      const [first, second] = querySpy.mock.calls
        .filter(([q]) => q.text.includes("INSERT INTO"))
        .map(([q]) => q.values[0]);
      expect(first).not.toBe(second);
    });
  });

  describe(".findOneValidByToken()", () => {
    test("Só considera sessões não expiradas", async () => {
      const querySpy = mockQuery([{ id: "s1" }]);

      const found = await session.findOneValidByToken("token");

      expect(found).toEqual({ id: "s1" });
      const [query] = querySpy.mock.calls[0];
      expect(query.text).toContain("sessions.expires_at > NOW()");
      expect(query.text).toContain("users.banned_at IS NULL");
      expect(query.text).toContain("INNER JOIN");
      expect(query.values).toEqual([sha256("token")]);
    });

    test("Sem resultado lança UnauthorizedError", async () => {
      mockQuery([]);

      const error = await session.findOneValidByToken("token").catch((e) => e);

      expect(error).toBeInstanceOf(UnauthorizedError);
      expect(error.message).toBe("Usuário não possui sessão ativa.");
    });
  });

  describe(".renew()", () => {
    test("Estende a expiração em 30 dias para usuário não banido", async () => {
      jest.useFakeTimers({ now: new Date("2026-03-01T12:00:00.000Z") });
      const querySpy = jest
        .fn()
        .mockResolvedValueOnce({ rows: [{ banned_at: null }], rowCount: 1 })
        .mockResolvedValueOnce({ rows: [{ id: "s1" }], rowCount: 1 });
      mockTransaction(querySpy);

      await session.renew("s1");

      const [query] = querySpy.mock.calls[1];
      expect(query.values).toEqual([
        "s1",
        new Date("2026-03-31T12:00:00.000Z"),
      ]);
    });

    test.each([
      ["banido", { banned_at: new Date() }],
      ["suspenso", { timeout_active: true }],
    ])("Não renova sessão de usuário %s", async (_, row) => {
      const querySpy = jest
        .fn()
        .mockResolvedValue({ rows: [row], rowCount: 1 });
      mockTransaction(querySpy);

      await expect(session.renew("s1")).rejects.toThrow(
        "Usuário não possui sessão ativa.",
      );
      expect(querySpy).toHaveBeenCalledTimes(1);
    });
  });

  describe(".expireById()", () => {
    test("Empurra a expiração para o passado", async () => {
      const querySpy = mockQuery([{ id: "s1" }]);

      await session.expireById("s1");

      const [query] = querySpy.mock.calls[0];
      expect(query.text).toContain("expires_at - interval '1 year'");
      expect(query.values).toEqual(["s1"]);
    });
  });

  describe(".expireAllByUserId()", () => {
    test("Expira todas as sessões do usuário usando a transação informada", async () => {
      const client = {
        query: jest
          .fn()
          .mockResolvedValue({ rows: [{ id: "s1" }, { id: "s2" }] }),
      };

      const expiredSessions = await session.expireAllByUserId("user-1", client);

      expect(expiredSessions).toEqual([{ id: "s1" }, { id: "s2" }]);
      const [query] = client.query.mock.calls[0];
      expect(query.text).toContain("expires_at - interval '1 year'");
      expect(query.values).toEqual(["user-1"]);
    });

    test("Cancela os links e códigos pendentes na mesma transação", async () => {
      const client = { query: jest.fn().mockResolvedValue({ rows: [] }) };

      await session.expireAllByUserId("user-1", client);

      const [query] = client.query.mock.calls[1];
      expect(query.text).toContain("DELETE FROM user_email_change_tokens");
      expect(query.text).toContain("DELETE FROM login_codes");
      expect(query.text).toContain("user_password_reset_tokens");
      expect(query.values).toEqual(["user-1"]);
    });
  });
});

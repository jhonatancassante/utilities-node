import { jest } from "@jest/globals";
import session from "@/lib/client/session.js";

const PASSWORD = "senha" + "-segura";

describe("lib/client/session.js", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe(".getCurrentUser()", () => {
    test("Recupera os dados da pessoa autenticada", async () => {
      const currentUser = { id: "user-id", username: "jhow" };
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(currentUser),
      });

      await expect(session.getCurrentUser()).resolves.toEqual(currentUser);
      expect(fetch).toHaveBeenCalledWith("/api/v1/user", {
        headers: { Accept: "application/json" },
      });
    });

    test("Retorna null quando não existe uma sessão autenticada", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: false,
        status: 403,
        json: jest.fn().mockResolvedValue({ message: "Acesso negado." }),
      });

      await expect(session.getCurrentUser()).resolves.toBeNull();
    });

    test("Com falha do servidor, repassa o erro em vez de deslogar", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: false,
        status: 503,
        json: jest.fn().mockResolvedValue({ message: "Fora do ar." }),
      });

      await expect(session.getCurrentUser()).rejects.toThrow("Fora do ar.");
    });
  });

  describe(".login()", () => {
    test("Pede o código de acesso enviando e-mail e senha", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ login_code_id: "code-id" }),
      });

      await session.login("jhow@example.com", PASSWORD);

      expect(fetch).toHaveBeenCalledWith("/api/v1/sessions", {
        method: "POST",
        body: JSON.stringify({
          email: "jhow@example.com",
          password: PASSWORD,
        }),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
    });
  });

  describe(".confirmLogin()", () => {
    test("Cria uma sessão enviando o código", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ id: "session-id" }),
      });

      await session.confirmLogin("code-id", "012345");

      expect(fetch).toHaveBeenCalledWith("/api/v1/login-codes/code-id", {
        method: "POST",
        body: JSON.stringify({ code: "012345" }),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
    });
  });

  describe(".logout()", () => {
    test("Encerra a sessão atual", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({}),
      });

      await session.logout();

      expect(fetch).toHaveBeenCalledWith("/api/v1/sessions", {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
    });
  });
});

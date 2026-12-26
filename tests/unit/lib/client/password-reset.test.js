import { jest } from "@jest/globals";
import {
  checkPasswordResetToken,
  requestPasswordReset,
  resetPassword,
} from "@/lib/client/password-reset.js";

const NEW_PASSWORD = "NovaSenha" + "@2026!" + "Segura";

function mockFetch() {
  return jest.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: jest.fn().mockResolvedValue({}),
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("lib/client/password-reset.js", () => {
  describe(".requestPasswordReset()", () => {
    test("Envia o e-mail por POST", async () => {
      const fetchMock = mockFetch();

      await requestPasswordReset("user@example.com");

      expect(fetchMock.mock.calls[0][0]).toBe("/api/v1/password-resets");
      expect(fetchMock.mock.calls[0][1]).toMatchObject({
        method: "POST",
        body: JSON.stringify({ email: "user@example.com" }),
      });
    });
  });

  describe(".checkPasswordResetToken()", () => {
    test("Consulta o token codificando o identificador", async () => {
      const fetchMock = mockFetch();

      await checkPasswordResetToken("a/b c");

      expect(fetchMock.mock.calls[0][0]).toBe(
        "/api/v1/password-resets/a%2Fb%20c",
      );
    });
  });

  describe(".resetPassword()", () => {
    test("Envia a nova senha por PATCH", async () => {
      const fetchMock = mockFetch();

      await resetPassword("token-id", NEW_PASSWORD);

      expect(fetchMock.mock.calls[0][0]).toBe(
        "/api/v1/password-resets/token-id",
      );
      expect(fetchMock.mock.calls[0][1]).toMatchObject({
        method: "PATCH",
        body: JSON.stringify({ password: NEW_PASSWORD }),
      });
    });
  });
});

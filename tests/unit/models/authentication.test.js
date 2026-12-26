import { jest } from "@jest/globals";

import {
  BannedUserError,
  TimedOutUserError,
  NotFoundError,
  UnauthorizedError,
} from "@/infra/errors.js";

const ANY_PASSWORD = "Senha_" + "Qualquer" + "_123";

describe("models/authentication.js", () => {
  let instance = 0;
  let authentication;
  let password;
  let user;
  let hashSpy;

  beforeEach(async () => {
    ({ default: password } = await import("@/models/password.js"));
    ({ default: user } = await import("@/models/user.js"));

    hashSpy = jest.spyOn(password, "hash");
    jest.spyOn(user, "findOneByEmail").mockRejectedValue(new NotFoundError({}));

    ({ default: authentication } = await import(
      `../../../models/authentication.js?instance=${++instance}`
    ));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe(".getUser()", () => {
    test("Não gera o hash falso ao carregar o módulo", () => {
      expect(hashSpy).not.toHaveBeenCalled();
    });

    test("Com email inexistente, gera o hash falso uma única vez", async () => {
      await expect(
        authentication.getUser("naoexiste@example.com", ANY_PASSWORD),
      ).rejects.toThrow(UnauthorizedError);

      await expect(
        authentication.getUser("outro@example.com", ANY_PASSWORD),
      ).rejects.toThrow(UnauthorizedError);

      expect(hashSpy).toHaveBeenCalledTimes(1);
    });

    test("Com email inexistente, devolve a mensagem genérica de autenticação", async () => {
      const error = await authentication
        .getUser("naoexiste@example.com", ANY_PASSWORD)
        .catch((e) => e);

      expect(error).toBeInstanceOf(UnauthorizedError);
      expect(error.message).toBe(
        "Não foi possível autenticar seu usuário no sistema.",
      );
    });

    test("Com credenciais corretas, rejeita uma conta banida com erro específico", async () => {
      jest.spyOn(user, "findOneByEmail").mockResolvedValue({
        id: "user-1",
        email: "banido@example.com",
        password: "ha" + "sh",
        banned_at: new Date(),
      });
      jest.spyOn(password, "compare").mockResolvedValue(true);

      await expect(
        authentication.getUser("banido@example.com", ANY_PASSWORD),
      ).rejects.toBeInstanceOf(BannedUserError);
    });

    test("Com senha incorreta, mantém o erro genérico mesmo para conta banida", async () => {
      jest.spyOn(user, "findOneByEmail").mockResolvedValue({
        id: "user-1",
        email: "banido@example.com",
        password: "ha" + "sh",
        banned_at: new Date(),
      });
      jest.spyOn(password, "compare").mockResolvedValue(false);

      await expect(
        authentication.getUser("banido@example.com", ANY_PASSWORD),
      ).rejects.toBeInstanceOf(UnauthorizedError);
    });

    test("Se a geração do hash falso falhar, tenta de novo na chamada seguinte", async () => {
      hashSpy.mockRejectedValueOnce(new Error("falha"));

      await expect(
        authentication.getUser("a@example.com", ANY_PASSWORD),
      ).rejects.toThrow(UnauthorizedError);

      await expect(
        authentication.getUser("b@example.com", ANY_PASSWORD),
      ).rejects.toThrow(UnauthorizedError);

      expect(hashSpy).toHaveBeenCalledTimes(2);
    });

    test("Com conta suspensa, rejeita até o fim do prazo e depois aceita", async () => {
      const suspended = {
        id: "user-1",
        password: "ha" + "sh",
        timeout_until: new Date(Date.now() + 60_000),
      };
      const released = { ...suspended, timeout_until: new Date(0) };
      jest
        .spyOn(user, "findOneByEmail")
        .mockResolvedValueOnce(suspended)
        .mockResolvedValueOnce(released);
      jest.spyOn(password, "compare").mockResolvedValue(true);

      await expect(
        authentication.getUser("suspenso@example.com", ANY_PASSWORD),
      ).rejects.toBeInstanceOf(TimedOutUserError);
      await expect(
        authentication.getUser("suspenso@example.com", ANY_PASSWORD),
      ).resolves.toBe(released);
    });

    test("Com conta suspensa, informa o prazo no horário de Brasília", async () => {
      jest.spyOn(user, "findOneByEmail").mockResolvedValue({
        password: "ha" + "sh",
        timeout_until: new Date("2999-01-01T01:30:00Z"),
      });
      jest.spyOn(password, "compare").mockResolvedValue(true);

      await expect(
        authentication.getUser("suspenso@example.com", ANY_PASSWORD),
      ).rejects.toThrow("Esta conta está suspensa até 31/12/2998, 22:30:00.");
    });
  });
});

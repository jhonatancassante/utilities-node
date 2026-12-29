import { jest } from "@jest/globals";

const ANY_PASSWORD = "Senha_" + "Qualquer" + "_123";

describe("models/authentication.ts", () => {
  let authentication: typeof import("@/models/authentication.ts").default;
  let UnauthorizedError: typeof import("@/infra/errors.ts").UnauthorizedError;
  let hashSpy: jest.SpiedFunction<(password: string) => Promise<string>>;

  // O hash falso fica guardado no módulo: cada teste precisa de uma cópia nova.
  beforeEach(async () => {
    jest.resetModules();
    const errors = await import("@/infra/errors.ts");
    const { default: password } = await import("@/models/password.ts");
    const { default: user } = await import("@/models/user.ts");
    UnauthorizedError = errors.UnauthorizedError;

    hashSpy = jest.spyOn(password, "hash");
    jest
      .spyOn(user, "findOneByEmail")
      .mockRejectedValue(new errors.NotFoundError({}));

    ({ default: authentication } = await import("@/models/authentication.ts"));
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
  });
});

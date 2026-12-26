import { ConfigurationError } from "@/infra/errors.js";
import password from "@/models/password.js";

const SECRET_PASSWORD = "Senha" + "-Segura-" + "123";
const PEPPER = "pepper" + "-de-" + "teste";

describe("models/password.js", () => {
  const originalPepper = process.env.PASSWORD_PEPPER;

  afterEach(() => {
    if (originalPepper === undefined) {
      delete process.env.PASSWORD_PEPPER;
    } else {
      process.env.PASSWORD_PEPPER = originalPepper;
    }
  });

  describe(".hash()", () => {
    test("Gera hash bcrypt diferente da senha original", async () => {
      process.env.PASSWORD_PEPPER = PEPPER;

      const hash = await password.hash(SECRET_PASSWORD);

      expect(hash).toMatch(/^\$2[aby]\$/);
      expect(hash).not.toContain(SECRET_PASSWORD);
    });

    test("Gera hashes diferentes para a mesma senha (salt)", async () => {
      process.env.PASSWORD_PEPPER = PEPPER;

      const first = await password.hash(SECRET_PASSWORD);
      const second = await password.hash(SECRET_PASSWORD);

      expect(first).not.toBe(second);
    });

    test("Normaliza a senha em Unicode (NFC) antes do hash", async () => {
      process.env.PASSWORD_PEPPER = PEPPER;
      const composed = "Sen\u00e7a" + "-Segura-" + "123";
      const decomposed = "Senc\u0327a" + "-Segura-" + "123";
      const hash = await password.hash(composed);

      await expect(password.compare(decomposed, hash)).resolves.toBe(true);
    });

    test("Sem PASSWORD_PEPPER, lança ConfigurationError", async () => {
      delete process.env.PASSWORD_PEPPER;

      await expect(password.hash(SECRET_PASSWORD)).rejects.toThrow(
        ConfigurationError,
      );
      await expect(password.compare(SECRET_PASSWORD, "x")).rejects.toThrow(
        ConfigurationError,
      );
    });
  });

  describe(".compare()", () => {
    test("Compara senha correta e incorreta", async () => {
      process.env.PASSWORD_PEPPER = PEPPER;
      const hash = await password.hash(SECRET_PASSWORD);

      await expect(password.compare(SECRET_PASSWORD, hash)).resolves.toBe(true);
      await expect(
        password.compare("Senha" + "-Errada-" + "123", hash),
      ).resolves.toBe(false);
    });

    test("Hash gerado com um pepper não valida com outro pepper", async () => {
      process.env.PASSWORD_PEPPER = PEPPER;
      const hash = await password.hash(SECRET_PASSWORD);

      process.env.PASSWORD_PEPPER = PEPPER.repeat(2);

      await expect(password.compare(SECRET_PASSWORD, hash)).resolves.toBe(
        false,
      );
    });
  });
});

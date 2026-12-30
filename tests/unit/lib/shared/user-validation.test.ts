import {
  validateUsername,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
} from "@/lib/shared/user-validation.ts";

describe("lib/shared/user-validation.ts", () => {
  describe(".validateUsername()", () => {
    test.each(["Jhow", "jhow_01", "jhow-brito", "JHOW_01"])(
      "Aceita o nome de usuário %s",
      (username) => {
        expect(validateUsername(username)).toBeNull();
      },
    );

    test.each(["ab", "a".repeat(31), "nome inválido", "nome.com", "çarlos"])(
      "Rejeita o nome de usuário %s",
      (username) => {
        expect(validateUsername(username)).not.toBeNull();
      },
    );
  });

  describe(".validateEmail()", () => {
    test.each([
      "jhow@example.com",
      "nome.sobrenome@sub.dominio.com.br",
      "nome_sobrenome@example.com",
      "nome-sobrenome@example.com",
      "nome_sobrenome-teste@meu-dominio.com.br",
    ])("Aceita o e-mail %s", (email) => {
      expect(validateEmail(email)).toBeNull();
    });

    test.each([
      "email-invalido",
      "nome@@example.com",
      ".nome@example.com",
      "nome..sobrenome@example.com",
      "a".repeat(245) + "@example.com",
    ])("Rejeita o e-mail %s", (email) => {
      expect(validateEmail(email)).not.toBeNull();
    });
  });

  describe(".validatePassword()", () => {
    test("Aceita senha com 16 caracteres e a composição mínima", () => {
      const password = "Aa" + "1!" + "bbbb" + "cccc" + "dddd";
      expect(validatePassword(password)).toBeNull();
    });

    test("Conta letras Unicode corretamente", () => {
      expect(validatePassword("Áá" + "1!" + "éééééé" + "éééééé")).toBeNull();
    });

    test("Rejeita senha menor que 16 caracteres", () => {
      const password = "Aa" + "1!" + "bbbb" + "cccc" + "ddd";
      expect(validatePassword(password)?.message).toBe(
        "A senha deve ter pelo menos 16 caracteres.",
      );
    });

    test("Rejeita senha maior que 64 caracteres", () => {
      const password = "Aa" + "1!" + "x".repeat(61);
      expect(validatePassword(password)).not.toBeNull();
    });

    test.each([
      ["AA" + "1!" + "BBBB" + "CCCC" + "DDDD", "letra minúscula"],
      ["aa" + "1!" + "bbbb" + "cccc" + "dddd", "letra maiúscula"],
      ["Aa" + "!!" + "bbbb" + "cccc" + "dddd", "número"],
      ["Aa" + "11" + "bbbb" + "cccc" + "dddd", "caractere especial"],
    ])("Rejeita senha sem %s", (password, missing) => {
      expect(validatePassword(password)?.message).toContain(missing);
    });

    test("Rejeita senhas comuns conhecidas", () => {
      const password = "Password" + "Password" + "12!!";
      expect(validatePassword(password)?.message).toBe(
        "A senha escolhida é muito comum e não pode ser utilizada.",
      );
    });
  });

  describe(".validatePasswordConfirmation()", () => {
    test("Aceita confirmação igual à senha", () => {
      expect(validatePasswordConfirmation("abc", "abc")).toBeNull();
    });

    test("Rejeita confirmação vazia", () => {
      expect(validatePasswordConfirmation("abc", "")?.message).toBe(
        "A confirmação da senha é obrigatória.",
      );
    });

    test("Rejeita confirmação diferente", () => {
      expect(validatePasswordConfirmation("abc", "abd")?.message).toBe(
        "As senhas informadas não coincidem.",
      );
    });
  });
});

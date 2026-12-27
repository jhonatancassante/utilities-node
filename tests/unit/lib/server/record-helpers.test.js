import { NotFoundError, ValidationError } from "@/infra/errors.js";
import {
  assertRecordId,
  isUuid,
  softDeleteMany,
  translateUniqueViolation,
  validateRecordInput,
} from "@/lib/server/record-helpers.js";

const VALID_ID = "99999999-9999-4999-8999-999999999999";

describe("lib/server/record-helpers.js", () => {
  describe(".isUuid()", () => {
    test("Aceita UUID válido, em maiúsculas ou minúsculas", () => {
      expect(isUuid(VALID_ID)).toBe(true);
      expect(isUuid(VALID_ID.toUpperCase())).toBe(true);
    });

    test.each([
      undefined,
      null,
      1,
      {},
      "",
      "abc",
      VALID_ID + "0",
      " " + VALID_ID,
    ])("Rejeita valor inválido: %p", (value) => {
      expect(isUuid(value)).toBe(false);
    });
  });

  describe(".assertRecordId()", () => {
    const options = { message: "Não encontrado.", action: "Verifique o ID." };

    test("Não lança erro para UUID válido", () => {
      expect(() => assertRecordId(VALID_ID, options)).not.toThrow();
    });

    test("Lança NotFoundError com a mensagem informada para ID inválido", () => {
      const error = (() => {
        try {
          assertRecordId("nao-e-uuid", options);
        } catch (thrown) {
          return thrown;
        }
      })();

      expect(error).toBeInstanceOf(NotFoundError);
      expect(error.message).toBe("Não encontrado.");
      expect(error.action).toBe("Verifique o ID.");
    });
  });

  describe(".translateUniqueViolation()", () => {
    test("Com índice único violado, lança o erro do model", async () => {
      const failure = Object.assign(new Error("query"), {
        cause: { code: "23505", constraint: "users_email_key" },
      });

      await expect(
        translateUniqueViolation(
          Promise.reject(failure),
          (constraint) => new ValidationError({ message: constraint }),
        ),
      ).rejects.toThrow("users_email_key");
    });

    test("Com outra falha do banco, mantém o erro original", async () => {
      const failure = Object.assign(new Error("query"), {
        cause: { code: "23503" },
      });

      await expect(
        translateUniqueViolation(Promise.reject(failure), () => new Error("x")),
      ).rejects.toBe(failure);
    });
  });

  describe(".validateRecordInput()", () => {
    const options = {
      rules: {
        name: { type: "string", maxLength: 5 },
        note: { type: "string", nullable: true },
        year: { type: "integer", min: 1, max: 9999 },
        points: { type: "integer" },
        price: { type: "number", min: 0 },
        annual: { type: "boolean" },
        tags: { type: "string_list" },
      },
      requiredFields: ["name"],
      objectError: { message: "Envie um objeto." },
      missingAction: "Informe o nome.",
    };

    test("Devolve só os campos enviados, com textos aparados", () => {
      expect(
        validateRecordInput(
          {
            name: " Ana ",
            note: "  ",
            year: 9999,
            price: 0.29,
            annual: false,
            tags: ["a", "b", "a"],
          },
          options,
        ),
      ).toEqual({
        name: "Ana",
        note: null,
        year: 9999,
        price: 0.29,
        annual: false,
        tags: ["a", "b"],
      });
    });

    test.each([
      [null, "Envie um objeto."],
      [[], "Envie um objeto."],
      [{ name: "Ana", id: 1 }, "não podem ser alterados: id."],
      [{ year: 1 }, "obrigatórios não foram informados: name."],
      [{ name: "  " }, "O campo name não pode ficar vazio."],
      [{ name: "Marina" }, "texto válido de até 5 caracteres."],
      [{ name: "Ana", year: 0 }, "número inteiro entre 1 e 9999."],
      [{ name: "Ana", year: "2026" }, "número inteiro entre 1 e 9999."],
      [{ name: "Ana", points: 2147483648 }, "deve ser um número inteiro."],
      [{ name: "Ana", price: 1.005 }, "até duas casas decimais a partir de 0."],
      [{ name: "Ana", annual: "true" }, "deve ser verdadeiro ou falso."],
      [{ name: "Ana", tags: "a" }, "deve ser uma lista de textos."],
      [{ name: "Ana", tags: ["a", 1] }, "deve ser uma lista de textos."],
    ])("Rejeita %j", (input, message) => {
      expect(() => validateRecordInput(input, options)).toThrow(message);
      expect(() => validateRecordInput(input, options)).toThrow(
        ValidationError,
      );
    });
  });

  describe(".softDeleteMany()", () => {
    const options = {
      selectionLabel: "itens",
      notFoundMessage: "Não encontrados.",
      notFoundAction: "Atualize.",
    };

    test.each([
      ["sem lista", undefined],
      ["lista vazia", []],
      ["ID que não é UUID", ["abc"]],
      ["IDs repetidos", [VALID_ID, VALID_ID]],
      [
        "mais de 500 IDs",
        Array.from(
          { length: 501 },
          (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
        ),
      ],
    ])("Rejeita seleção inválida: %s", async (_, ids) => {
      const error = await softDeleteMany("items", ids, options).catch((e) => e);

      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe(
        "A exclusão em lote deve conter entre 1 e 500 IDs únicos.",
      );
      expect(error.action).toBe("Revise a seleção de itens e tente novamente.");
    });

    test("Rejeita nome de tabela fora do padrão", async () => {
      await expect(
        softDeleteMany("items; DROP TABLE users", [VALID_ID], options),
      ).rejects.toThrow("Nome de tabela inválido");
    });
  });
});

import { describeCharacterError } from "@/features/character-sheet/lib/saved-characters-api.ts";
import { APIError } from "@/lib/client/api.ts";

describe("features/character-sheet/lib/saved-characters-api.ts", () => {
  describe(".describeCharacterError()", () => {
    test.each([401, 403])("Com %i, pede para entrar de novo", (statusCode) => {
      const error = new APIError({
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "x".',
        statusCode,
      });

      expect(describeCharacterError(error)).toBe(
        "Sua sessão terminou ou sua conta perdeu a permissão. Entre de novo em outra aba e tente outra vez aqui.",
      );
    });

    test("Com outro erro, junta a mensagem e o que fazer", () => {
      const error = new APIError({ message: "Sem conexão.", action: "Tente." });

      expect(describeCharacterError(error)).toBe("Sem conexão. Tente.");
    });
  });
});

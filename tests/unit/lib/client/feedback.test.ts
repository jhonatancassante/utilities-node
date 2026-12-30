import { jest } from "@jest/globals";
import { renderToStaticMarkup } from "react-dom/server";

import { toast } from "@/components/ui/toast";
import { APIError } from "@/lib/client/api.ts";
import { feedbackFromError, showToast } from "@/lib/client/feedback.ts";

describe("lib/client/feedback.ts", () => {
  describe(".showToast()", () => {
    test.each([
      ["success", "Sucesso", 4000],
      ["warning", "Atenção", 6000],
      ["error", "Erro", 8000],
    ] as const)(
      "Aviso %s diz o tipo ao leitor de tela, tem o tempo certo e fecha só a si",
      (type, label, timeout) => {
        const add = jest.spyOn(toast, "add").mockReturnValue("aviso-1");
        const close = jest.spyOn(toast, "close").mockReturnValue();

        const closeToast = showToast(type, "Mensagem.");

        const options = add.mock.calls[0]![0];
        expect(options.timeout).toBe(timeout);
        expect(renderToStaticMarkup(options.title)).toBe(
          `<span class="sr-only">${label}: </span>Mensagem.`,
        );

        closeToast();
        expect(close).toHaveBeenCalledWith("aviso-1");

        jest.restoreAllMocks();
      },
    );
  });

  describe(".feedbackFromError()", () => {
    test("Erro devolvido pela API mantém o nome para ser exibido em modal", () => {
      const error = new APIError({
        name: "ValidationError",
        message: "Dados inválidos.",
        action: "Revise os campos.",
        statusCode: 400,
      });

      expect(feedbackFromError(error)).toEqual({
        type: "error",
        name: "ValidationError",
        message: "Dados inválidos.",
        action: "Revise os campos.",
      });
    });

    test("Falha sem resposta da API vira aviso simples, sem nome", () => {
      const feedback = feedbackFromError(new TypeError("Failed to fetch"));

      expect(feedback.type).toBe("error");
      expect(feedback.name).toBeUndefined();
      expect(feedback.message).toBe("Failed to fetch");
    });
  });
});

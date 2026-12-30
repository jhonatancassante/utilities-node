import { jest } from "@jest/globals";
import { renderToStaticMarkup } from "react-dom/server";

import { toast } from "@/components/ui/toast";
import { showToast } from "@/lib/client/feedback.ts";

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
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import SourceBadge from "@/features/character-sheet/components/SourceBadge";

const render = (source?: string) =>
  renderToStaticMarkup(
    createElement("span", null, "Anão", createElement(SourceBadge, { source })),
  ).replace(/<[^>]+>/g, "");

describe("features/character-sheet/components/SourceBadge/index.tsx", () => {
  describe("SourceBadge", () => {
    test("Separa o nome do livro do texto com um espaço", () => {
      expect(render("livro-base")).toBe("Anão Livro Base");
    });

    test("Não mostra nada quando a origem é desconhecida", () => {
      expect(render()).toBe("Anão");
    });
  });
});

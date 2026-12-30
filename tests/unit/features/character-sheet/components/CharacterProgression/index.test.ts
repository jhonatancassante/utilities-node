import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";
import type { LevelUpRequest } from "@/features/character-sheet/components/CharacterProgression";
import "../dialog-mock.ts";

const { default: CharacterProgression } =
  await import("@/features/character-sheet/components/CharacterProgression");

// Desenha a evolução com cada um dos pedidos, na ordem.
function render(requests: (LevelUpRequest | null)[]) {
  function Page() {
    const [index, setIndex] = useState(0);
    const { draft, validation } = useCharacterDraft();
    const page = CharacterProgression({
      levelUpRequest: requests[index]!,
      onEditDeity: () => {},
      draft: { ...draft, classId: "warrior" },
      creationValidation: validation,
      onSpellSelectionChange: () => {},
      onSchoolSelectionChange: () => {},
      onDeityPowersChange: () => {},
      onInitialFeatureChoiceChange: () => {},
      onProgressionSummaryChange: () => {},
    });

    if (index < requests.length - 1) {
      setIndex(index + 1);
    }

    return page;
  }

  return renderToStaticMarkup(createElement(Page));
}

describe("features/character-sheet/components/CharacterProgression/index.tsx", () => {
  describe("CharacterProgression", () => {
    const request = { id: 1, count: 1 };

    test("Com um pedido novo de subir de nível, abre a janela", () => {
      expect(render([null, request])).toContain(
        "Progressão de nível — Nível 2",
      );
    });

    test("Com um pedido anterior à montagem, não sobe a ficha aberta agora", () => {
      expect(render([request])).not.toContain("Progressão de nível");
    });
  });
});

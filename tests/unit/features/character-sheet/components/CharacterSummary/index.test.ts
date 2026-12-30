import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import CharacterSummary from "@/features/character-sheet/components/CharacterSummary";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";

describe("features/character-sheet/components/CharacterSummary/index.tsx", () => {
  describe("CharacterSummary", () => {
    test("Diz ao leitor de tela se cada perícia é treinada", () => {
      function Page() {
        const character = useCharacterDraft();
        const [first, second] = character.view.summarySkillRows;

        return createElement(CharacterSummary, {
          character: {
            ...character,
            view: {
              ...character.view,
              summarySkillRows: [
                { ...first!, trained: true },
                { ...second!, trained: false },
              ],
            },
          },
        });
      }

      const labels = renderToStaticMarkup(createElement(Page)).match(
        /(?:Não treinada|Treinada):/g,
      );

      expect(labels).toEqual(["Treinada:", "Não treinada:"]);
    });

    test("Mostra 0 no atributo zerado, e não um traço", () => {
      function Page() {
        const character = useCharacterDraft();

        return createElement(CharacterSummary, {
          character: {
            ...character,
            view: {
              ...character.view,
              summaryAttributes: character.draft.baseAttributes,
            },
          },
        });
      }

      expect(renderToStaticMarkup(createElement(Page))).toContain(
        'Força<strong class="tabular-nums">0</strong>',
      );
    });
  });
});

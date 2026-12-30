import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import RaceChoiceField from "@/features/character-sheet/components/RaceChoiceField";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";
import type { PosthumousMemory } from "@/features/character-sheet/lib/rules/data/races.ts";

describe("features/character-sheet/components/RaceChoiceField/index.tsx", () => {
  describe("RaceChoiceField", () => {
    test("Osteon que foi anão escolhe a habilidade dele na Memória Póstuma", () => {
      const render = (posthumousMemory: PosthumousMemory) => {
        function Page() {
          const character = useCharacterDraft();

          return createElement(RaceChoiceField, {
            character: {
              ...character,
              draft: {
                ...character.draft,
                raceId: "osteon",
                raceSelections: { posthumousMemory },
              },
            },
            choiceId: "posthumousMemory",
            allowedValues: [],
          });
        }

        return renderToStaticMarkup(createElement(Page));
      };
      const type = "humanoid-race-feature";

      expect(render({ type })).not.toContain("Conhecimento das Rochas");
      expect(render({ type, raceId: "dwarf" })).toContain(
        '<option value="rock-knowledge">Conhecimento das Rochas</option>',
      );
      // A regra não aceita o humano, então a lista não o oferece.
      expect(render({ type })).not.toContain('value="human"');
    });
  });
});

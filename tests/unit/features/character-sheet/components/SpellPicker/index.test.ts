import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import SpellPicker from "@/features/character-sheet/components/SpellPicker";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";
import useCharacterProgression from "@/features/character-sheet/hooks/use-character-progression.ts";

describe("features/character-sheet/components/SpellPicker/index.tsx", () => {
  describe("SpellPicker", () => {
    test.each([
      ["hermit", true],
      ["martial-mage", true],
      ["ventanista", false],
    ])("Com %s na multiclasse, pede as escolas: %s", (classId, asksSchools) => {
      function Page() {
        const { draft, validation } = useCharacterDraft();
        const progress = useCharacterProgression({
          draft,
          creationValidation: validation,
          onSpellSelectionChange: () => {},
          onSchoolSelectionChange: () => {},
          onDeityPowersChange: () => {},
          onInitialFeatureChoiceChange: () => {},
          onProgressionSummaryChange: () => {},
          initialLevels: [{ classId: "warrior" }, { classId }],
        });

        return createElement(SpellPicker, { progress });
      }

      const html = renderToStaticMarkup(createElement(Page));

      expect(html).toContain("Magias dos níveis seguintes");
      expect(html.includes("Escolas de magia (")).toBe(asksSchools);
    });
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import CreationWizard from "@/features/character-sheet/components/CreationWizard";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";

describe("features/character-sheet/components/CreationWizard/index.tsx", () => {
  describe("CreationWizard", () => {
    test("Com paladino na segunda classe, oferece a montaria sagrada", () => {
      function Page() {
        const character = useCharacterDraft();

        return createElement(CreationWizard, {
          character: {
            ...character,
            draft: {
              ...character.draft,
              classId: "warrior",
              partners: [{ id: "cavalo" }],
            },
            progressionSummary: {
              characterLevel: 6,
              classLevels: { warrior: 1, paladin: 5 },
            },
          },
          initialStepId: "partners",
          editing: true,
          onStartLevelChange: () => {},
          onCancel: () => {},
          onFinish: () => {},
        });
      }

      expect(renderToStaticMarkup(createElement(Page))).toContain(
        "É a montaria sagrada do paladino",
      );
    });
  });
});

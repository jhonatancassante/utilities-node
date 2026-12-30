import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";
import "../dialog-mock.ts";

const { default: CreationWizard } =
  await import("@/features/character-sheet/components/CreationWizard");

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

    test("Editando com pendência na 1ª etapa, a etapa travada não aparece como concluída", () => {
      function Page() {
        return createElement(CreationWizard, {
          character: useCharacterDraft(),
          initialStepId: "basics",
          editing: true,
          onStartLevelChange: () => {},
          onCancel: () => {},
          onFinish: () => {},
        });
      }

      const html = renderToStaticMarkup(createElement(Page));

      expect(html).toContain('aria-label="Etapa 2: Atributos"');
      expect(html).not.toContain("(concluída)");
    });
  });
});

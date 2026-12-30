import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "@/components/ui/button";
import "../dialog-mock.ts";
import { findElements } from "../find-elements.ts";

const { default: CharacterCreator } =
  await import("@/features/character-sheet/components/CharacterCreator");
const { default: CharacterProgression } =
  await import("@/features/character-sheet/components/CharacterProgression");
const { default: CreationWizard } =
  await import("@/features/character-sheet/components/CreationWizard");
const { default: DevotionNotices } =
  await import("@/features/character-sheet/components/DevotionNotices");

describe("features/character-sheet/components/CharacterCreator/index.tsx", () => {
  describe("CharacterCreator", () => {
    test("Com classe devota sem deus, o botão do aviso abre a etapa da devoção", () => {
      const clicks = [
        "Ver e editar todos os níveis",
        "Ir para devoção na criação",
      ];

      function Page() {
        const page = CharacterCreator();
        const [progression] = findElements(page, CharacterProgression);
        const evolution = CharacterProgression({
          ...progression!.props,
          draft: { ...progression!.props.draft, classId: "cleric" },
        });
        const [notices] = findElements(evolution, DevotionNotices);
        const button = [
          ...findElements(evolution, Button),
          ...findElements(notices && DevotionNotices(notices.props), Button),
        ].find(({ props }) => props.children === clicks[0]);

        if (button) {
          clicks.shift();
          // @ts-expect-error estes botões não usam o evento do clique
          button.props.onClick!();
        }

        return page;
      }

      expect(renderToStaticMarkup(createElement(Page))).toMatch(
        /aria-current="step" aria-label="Etapa \d+: Divindade/,
      );
      expect(clicks).toEqual([]);
    });

    test("Com pendências fora da criação, mostra todas na ficha", () => {
      let step = 0;

      function Page() {
        const page = CharacterCreator();

        if (step === 0) {
          findElements(page, CharacterProgression)[0]!.props.onEditDeity();
        } else if (step === 1) {
          const { character, onFinish } = findElements(page, CreationWizard)[0]!
            .props;

          character.actions.changeClass("bard");
          character.actions.changeOrigin("amnesiac");
          character.actions.applyStartingEquipment({
            classId: "bard",
            originId: "amnesiac",
            armorId: "",
            shieldId: "",
            items: [],
          });
          character.actions.setProgressionSummary({
            errors: ["Pendência da evolução."],
          });
          onFinish();
        }
        step += 1;

        return page;
      }

      const [, pending] = renderToStaticMarkup(createElement(Page)).split(
        "Há escolhas que precisam de atenção",
      );

      for (const message of [
        "Informe o nome do personagem.",
        "Escolha exatamente 3 escolas de magia.",
        "Informe um ou mais itens válidos para a origem Amnésico.",
        "Pendência da evolução.",
      ]) {
        expect(pending).toContain(`<li>${message}</li>`);
      }
    });
  });
});

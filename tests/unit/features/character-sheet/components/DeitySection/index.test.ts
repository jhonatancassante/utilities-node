import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

import DeitySection from "@/features/character-sheet/components/DeitySection";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";
import { findElements } from "../find-elements.ts";

describe("features/character-sheet/components/DeitySection/index.tsx", () => {
  describe("DeitySection", () => {
    test("Com multiclasse, bloqueia o deus que a segunda classe não aceita", () => {
      const isBlocked = (devotionClassIds: string[]) => {
        let blocked: boolean | undefined;

        function Page() {
          const character = useCharacterDraft();
          const section = DeitySection({
            character: {
              ...character,
              draft: { ...character.draft, raceId: "human", classId: "cleric" },
              validation: { ...character.validation, devotionClassIds },
            },
          });

          blocked = findElements(section, PowerChoiceList)
            .find(({ props }) => props.name === "Divindade")!
            .props.options.find(({ id }) => id === "thwor")!.disabled;

          return section;
        }

        renderToStaticMarkup(createElement(Page));

        return blocked;
      };

      expect(isBlocked(["cleric"])).toBe(false);
      expect(isBlocked(["cleric", "druid"])).toBe(true);
    });

    test("Com clérigo na segunda classe, dá as opções e os poderes dele", () => {
      let step = 0;

      function Page() {
        const character = useCharacterDraft();

        if (step === 0) {
          step += 1;
          character.actions.changeClass("barbarian");
          character.actions.changeDeity("lena");
          character.actions.setProgressionSummary({
            classLevels: { barbarian: 1, cleric: 1 },
          });
        }

        return createElement(DeitySection, { character });
      }

      const html = renderToStaticMarkup(createElement(Page));

      expect(html).toContain("Clérigo do Panteão");
      expect(html).toContain("A clériga já deu à luz ao menos uma vez");
      expect(html).toContain("Poderes concedidos (0/2)");
    });

    test("Com fundamentalista que ganha uma classe devota, deixa trocar o dogma", () => {
      const render = (fundamentalistDogmaKind: string) => {
        let started = false;

        function Page() {
          const character = useCharacterDraft();

          if (!started) {
            started = true;
            character.actions.changeClass("barbarian");
            character.actions.changeDeity("khalmyr");
            character.actions.set("fundamentalist", true);
            character.actions.set(
              "fundamentalistDogmaKind",
              fundamentalistDogmaKind,
            );
            character.actions.setProgressionSummary({
              classLevels: { barbarian: 1, paladin: 1 },
            });
          }

          return createElement(DeitySection, { character });
        }

        return renderToStaticMarkup(createElement(Page));
      };

      expect(render("priest")).toContain("Selecione o dogma");
      expect(render("paladin")).not.toContain("Selecione o dogma");
      expect(render("")).not.toContain("Selecione o dogma");
    });

    test("Com culto marcado e sem a classe que o permite, deixa desmarcar", () => {
      let started = false;

      function Page() {
        const character = useCharacterDraft();

        if (!started) {
          started = true;
          character.actions.changeClass("barbarian");
          character.actions.set("worshipGood", true);
        }

        return createElement(DeitySection, { character });
      }

      const html = renderToStaticMarkup(createElement(Page));

      expect(html).toContain("Paladino do bem");
      expect(html).not.toContain("Druida de Arton");
    });
  });
});

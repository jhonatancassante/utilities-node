import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";
import { initialDraft } from "@/features/character-sheet/lib/rules/creation-draft.ts";

// Os erros das magias iniciais de um clérigo com estas magias conhecidas.
function getSpellErrors(cleric: string[]) {
  let errors: string[] = [];
  let loaded = false;

  function Page() {
    const { actions, initialSpellcastingValidation } = useCharacterDraft();

    if (!loaded) {
      loaded = true;
      actions.load({
        draft: {
          ...initialDraft,
          classId: "cleric",
          knownSpellsByClass: { cleric },
        },
        initialMoneyState: null,
        originMoneyBonus: 0,
      });
    }
    errors = initialSpellcastingValidation.errors;

    return null;
  }

  renderToStaticMarkup(createElement(Page));

  return errors;
}

describe("features/character-sheet/hooks/use-character-draft.ts", () => {
  describe("useCharacterDraft()", () => {
    const initial = ["bencao", "luz", "comando"];

    test("Com a magia do 2º nível na lista, confere só as do 1º", () => {
      expect(getSpellErrors(initial)).toEqual([]);
      expect(getSpellErrors([...initial, "santuario"])).toEqual([]);
    });

    test.each([
      ["faltando", ["bencao", "luz"], "exatamente 3 magias"],
      ["repetida", ["luz", "luz", "comando", "bencao"], "mais de uma vez"],
      ["em branco", ["bencao", "", "comando", "luz"], "exatamente 3 magias"],
      // A tela grava pela posição: escolher a 1ª e a 3ª deixa um buraco na lista.
      [
        "pulada",
        Object.assign(["bencao"], { 2: "comando" }),
        "exatamente 3 magias",
      ],
    ])("Com magia inicial %s, dá erro", (_, spellIds, message) => {
      const errors = getSpellErrors(spellIds);

      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain(message);
    });
  });
});

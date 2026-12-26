import { validateKhalmyrAttributes } from "@/features/character-sheet/lib/rules/attributes.js";
import { initialDraft } from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import {
  CREATION_STEPS,
  canAdvanceFrom,
  firstBlockedStepIndex,
  getCreationSteps,
  groupErrorsByStep,
} from "@/features/character-sheet/lib/creation-steps.js";

describe("features/character-sheet/lib/creation-steps.js", () => {
  describe(".getCreationSteps()", () => {
    test("Com raça que não escolhe origem (golem)", () => {
      const withOrigin = getCreationSteps("human").map(({ id }) => id);
      const golem = getCreationSteps("golem").map(({ id }) => id);

      expect(withOrigin).toContain("origin");
      expect(golem).not.toContain("origin");
      expect(golem).toHaveLength(withOrigin.length - 1);
      expect(golem.at(-1)).toBe("review");
    });

    test("Com raça sem escolhas próprias (anão)", () => {
      const dwarf = getCreationSteps("dwarf").map(({ id }) => id);
      const human = getCreationSteps("human").map(({ id }) => id);

      expect(dwarf).not.toContain("race");
      expect(dwarf).toContain("origin");
      expect(human).toContain("race");
      expect(getCreationSteps("golem").map(({ id }) => id)).toContain("race");
    });

    test("Com raças abertas, o anão ganha a etapa de escolhas da raça", () => {
      expect(
        getCreationSteps("dwarf", { openRaces: true }).map(({ id }) => id),
      ).toContain("race");
    });

    const stepIds = (raceId, options) =>
      getCreationSteps(raceId, options).map(({ id }) => id);

    test("Com criança, esconde a etapa de origem", () => {
      expect(stepIds("human", { ageBracket: "young" })).toContain("origin");
      expect(stepIds("human", { ageBracket: "child" })).not.toContain("origin");
    });
  });

  describe(".groupErrorsByStep()", () => {
    test("Com erros de várias etapas e um desconhecido", () => {
      const groups = groupErrorsByStep([
        "Informe o nome do personagem.",
        "A distribuição ultrapassa os pontos disponíveis.",
        "Escolha exatamente dois benefícios da origem.",
        "Escolha uma divindade válida.",
        "Algo que ninguém reconhece.",
      ]);

      expect(groups.basics).toHaveLength(1);
      expect(groups.attributes).toHaveLength(1);
      expect(groups.origin).toHaveLength(1);
      expect(groups.deity).toHaveLength(1);
      expect(groups.review).toEqual(["Algo que ninguém reconhece."]);
    });

    test("Com erros de escolhas da raça, separa da etapa de identidade", () => {
      const groups = groupErrorsByStep([
        "Escolha uma raça válida.",
        "Escolha 3 atributos para o bônus racial.",
        "Escolha duas perícias para a habilidade Versátil.",
        "Escolha 2 perícia(s) adicional(is) concedida(s) pela raça.",
        "Esta raça não concede perícias adicionais livres.",
        "Escolha uma opção válida para Memória Póstuma.",
      ]);

      expect(groups.basics).toEqual(["Escolha uma raça válida."]);
      expect(groups.race).toHaveLength(5);
      expect(groups.review).toEqual([]);
    });

    test("Sem a etapa de origem, os erros dela vão para a revisão", () => {
      const steps = getCreationSteps("golem");
      const groups = groupErrorsByStep(
        ["Escolha exatamente dois benefícios da origem."],
        {},
        steps,
      );

      expect(groups.origin).toBeUndefined();
      expect(groups.review).toHaveLength(1);
      expect(canAdvanceFrom(1, [], [], {}, steps)).toBe(true);
    });

    test("Com erros de parceiro e montaria", () => {
      const groups = groupErrorsByStep([
        "Parceiros: o limite é 1 (nível 1).",
        "Escolha o poder do parceiro Guardião.",
        "A montaria Cavalo exige algo.",
      ]);

      expect(groups.partners).toHaveLength(3);
    });

    test("Com os erros do rascunho inicial, nenhum sobra para a revisão", () => {
      const { errors } = validateCharacterCreation(initialDraft);
      const groups = groupErrorsByStep(errors);

      expect(errors.length).toBeGreaterThan(0);
      expect(groups.review).toEqual([]);
    });

    test("Com erro da distribuição Khalmyr, vai para a etapa de atributos", () => {
      const { errors } = validateKhalmyrAttributes({
        strength: 0,
        dexterity: 0,
        constitution: 0,
        intelligence: 0,
        wisdom: 0,
        charisma: 0,
      });

      expect(errors).toHaveLength(1);
      expect(groupErrorsByStep(errors).attributes).toEqual(errors);
    });
  });

  describe(".canAdvanceFrom()", () => {
    test("Com pendência em outra etapa e na própria etapa", () => {
      const errors = ["A distribuição ultrapassa os pontos disponíveis."];

      expect(canAdvanceFrom(0, errors)).toBe(true);
      expect(canAdvanceFrom(1, errors)).toBe(false);
    });

    test("Com erros forçados em uma etapa", () => {
      const forced = { basics: ["Escolha as magias iniciais."] };

      expect(groupErrorsByStep([], forced).basics).toHaveLength(1);
      expect(canAdvanceFrom(0, [], [], forced)).toBe(false);
      expect(canAdvanceFrom(1, [], [], forced)).toBe(true);
      expect(canAdvanceFrom(CREATION_STEPS.length - 1, [], [], forced)).toBe(
        false,
      );
      expect(firstBlockedStepIndex([], forced)).toBe(0);
    });

    test("Na revisão, com e sem pendências da ficha e da evolução", () => {
      const last = CREATION_STEPS.length - 1;

      expect(canAdvanceFrom(last, [])).toBe(true);
      expect(canAdvanceFrom(last, [], ["Escolha o tipo de Protótipo."])).toBe(
        false,
      );
      expect(canAdvanceFrom(last, ["Qualquer erro."])).toBe(false);
    });

    test("Com índice inexistente", () => {
      expect(canAdvanceFrom(99, [])).toBe(false);
    });
  });

  describe(".firstBlockedStepIndex()", () => {
    test("Sem pendências e com pendência na primeira etapa", () => {
      expect(firstBlockedStepIndex([])).toBe(CREATION_STEPS.length - 1);
      expect(firstBlockedStepIndex(["Informe o nome do personagem."])).toBe(0);
    });
  });
});

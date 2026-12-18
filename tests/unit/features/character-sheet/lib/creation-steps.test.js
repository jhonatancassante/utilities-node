import {
  CREATION_STEPS,
  canAdvanceFrom,
  firstBlockedStepIndex,
  getCreationSteps,
  groupErrorsByStep,
} from "@/features/character-sheet/lib/creation-steps.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { initialDraft } from "@/features/character-sheet/lib/rules/creation-draft.js";

describe("features/character-sheet/lib/creation-steps.js", () => {
  describe(".canAdvanceFrom()", () => {
    test("raças que não escolhem origem (golem) não têm a etapa de origem", () => {
      const withOrigin = getCreationSteps("human").map(({ id }) => id);
      const golem = getCreationSteps("golem").map(({ id }) => id);

      expect(withOrigin).toContain("origin");
      expect(golem).not.toContain("origin");
      expect(golem).toHaveLength(withOrigin.length - 1);
      expect(golem.at(-1)).toBe("review");
    });

    test("raças sem escolhas (anão) não têm a etapa de escolhas da raça", () => {
      const dwarf = getCreationSteps("dwarf").map(({ id }) => id);
      const human = getCreationSteps("human").map(({ id }) => id);

      expect(dwarf).not.toContain("race");
      expect(dwarf).toContain("origin");
      expect(human).toContain("race");
      expect(getCreationSteps("golem").map(({ id }) => id)).toContain("race");
    });

    test("sem a etapa de origem, os erros dela vão para a revisão", () => {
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

    test("a revisão é a última etapa", () => {
      expect(CREATION_STEPS.at(-1).id).toBe("review");
    });

    test("agrupa cada erro na etapa certa", () => {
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

    test("a etapa de raça vem depois de origem e divindade, e as perícias depois da raça", () => {
      const ids = CREATION_STEPS.map(({ id }) => id);

      expect(ids.indexOf("origin")).toBeLessThan(ids.indexOf("race"));
      expect(ids.indexOf("deity")).toBeLessThan(ids.indexOf("race"));
      expect(ids.indexOf("race")).toBeLessThan(ids.indexOf("skills"));
      expect(ids.indexOf("skills")).toBeLessThan(ids.indexOf("equipment"));
    });

    test("escolhas da raça caem na etapa de raça, não na de identidade", () => {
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

    test("erros forçados entram na etapa indicada e bloqueiam o avanço", () => {
      const forced = { basics: ["Escolha as magias iniciais."] };

      expect(groupErrorsByStep([], forced).basics).toHaveLength(1);
      expect(canAdvanceFrom(0, [], [], forced)).toBe(false);
      expect(canAdvanceFrom(1, [], [], forced)).toBe(true);
      expect(canAdvanceFrom(CREATION_STEPS.length - 1, [], [], forced)).toBe(
        false,
      );
      expect(firstBlockedStepIndex([], forced)).toBe(0);
    });

    test("bloqueia o avanço só quando a própria etapa tem pendência", () => {
      const errors = ["A distribuição ultrapassa os pontos disponíveis."];

      expect(canAdvanceFrom(0, errors)).toBe(true);
      expect(canAdvanceFrom(1, errors)).toBe(false);
    });

    test("a revisão exige zero pendências, inclusive as da evolução", () => {
      const last = CREATION_STEPS.length - 1;

      expect(canAdvanceFrom(last, [])).toBe(true);
      expect(canAdvanceFrom(last, [], ["Escolha o tipo de Protótipo."])).toBe(
        false,
      );
      expect(canAdvanceFrom(last, ["Qualquer erro."])).toBe(false);
    });

    test("índice inexistente nunca avança", () => {
      expect(canAdvanceFrom(99, [])).toBe(false);
    });

    test("primeira etapa bloqueada ou a revisão quando tudo está certo", () => {
      expect(firstBlockedStepIndex([])).toBe(CREATION_STEPS.length - 1);
      expect(firstBlockedStepIndex(["Informe o nome do personagem."])).toBe(0);
    });

    test("todo erro do rascunho inicial cai numa etapa conhecida (sem revisão)", () => {
      const { errors } = validateCharacterCreation(initialDraft);
      const groups = groupErrorsByStep(errors);

      expect(errors.length).toBeGreaterThan(0);
      expect(groups.review).toEqual([]);
    });
  });

  describe(".validateCharacterCreation()", () => {
    const base = {
      ...initialDraft,
      name: "Teste",
      raceId: "dwarf",
      attributeMethod: "free",
    };

    test("aceita valores inteiros na faixa", () => {
      const result = validateCharacterCreation({
        ...base,
        baseAttributes: {
          strength: 3,
          dexterity: 2,
          constitution: 1,
          intelligence: 0,
          wisdom: -1,
          charisma: 4,
        },
      });

      expect(result.errors.filter((e) => /livre/i.test(e))).toEqual([]);
      expect(result.attributes).not.toBeNull();
    });

    test("rejeita valores fora da faixa ou não inteiros", () => {
      const result = validateCharacterCreation({
        ...base,
        baseAttributes: { ...base.baseAttributes, strength: 11, wisdom: 1.5 },
      });

      expect(result.errors.some((e) => /livre/i.test(e))).toBe(true);
      expect(result.attributes).toBeNull();
    });
  });

  describe(".groupErrorsByStep()", () => {
    it("fica antes da revisão e recebe os erros de parceiro e montaria", () => {
      const ids = CREATION_STEPS.map(({ id }) => id);

      expect(ids.indexOf("partners")).toBe(ids.length - 2);

      const groups = groupErrorsByStep([
        "Parceiros: o limite é 1 (nível 1).",
        "Escolha o poder do parceiro Guardião.",
        "A montaria Cavalo exige algo.",
      ]);

      expect(groups.partners).toHaveLength(3);
    });
  });
});

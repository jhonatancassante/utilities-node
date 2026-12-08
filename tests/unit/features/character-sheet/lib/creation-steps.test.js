import {
  CREATION_STEPS,
  canAdvanceFrom,
  firstBlockedStepIndex,
  groupErrorsByStep,
} from "@/features/character-sheet/lib/creation-steps.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { initialDraft } from "@/features/character-sheet/lib/rules/creation-draft.js";

describe("creation-steps", () => {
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

describe("método de atributos livre", () => {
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

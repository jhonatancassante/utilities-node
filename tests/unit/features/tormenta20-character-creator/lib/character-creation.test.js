import { validateCharacterCreation } from "@/features/tormenta20-character-creator/lib/character-creation.js";

const validHumanDraft = {
  name: "Aventureiro",
  gender: "female",
  raceId: "human",
  classId: "warrior",
  originId: "acolyte",
  deityId: "",
  worshipGood: false,
  baseAttributes: {
    strength: 2,
    dexterity: 1,
    constitution: 2,
    intelligence: 0,
    wisdom: 2,
    charisma: 0,
  },
  flexibleAttributes: ["strength", "dexterity", "wisdom"],
  raceSelections: {},
  classChoices: {},
  classSkills: ["fight", "athletics", "perception"],
  intelligenceSkills: [],
  originSkills: ["medicine"],
  originPowers: ["church-member"],
  originSpecialSelections: {},
  deityPowers: [],
  versatilitySkills: ["acrobatics", "deception"],
  versatilityPower: "",
  deformitySkills: [],
  deformityPower: "",
};

describe("criação de personagem de Tormenta20", () => {
  test("valida uma ficha humana de 1º nível e calcula os valores derivados", () => {
    const result = validateCharacterCreation(validHumanDraft);

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.attributes).toEqual({
      strength: 3,
      dexterity: 2,
      constitution: 2,
      intelligence: 0,
      wisdom: 3,
      charisma: 0,
    });
    expect(result.derivedStats).toMatchObject({
      level: 1,
      maximumHitPoints: 22,
      maximumMana: 3,
      defense: 12,
    });
    expect(result.trainedSkills).toEqual(
      expect.arrayContaining([
        "fortitude",
        "fight",
        "athletics",
        "perception",
        "medicine",
        "acrobatics",
        "deception",
      ]),
    );
  });

  test("inclui perícias adicionais concedidas pela raça e por Inteligência", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      raceId: "kliren",
      flexibleAttributes: [],
      racialSkills: ["acrobatics"],
      intelligenceSkills: ["knowledge", "religion"],
      versatilitySkills: [],
      versatilityPower: "",
    });

    expect(result.valid).toBe(true);
    expect(result.trainedSkills).toEqual(
      expect.arrayContaining([
        "acrobatics",
        "knowledge",
        "religion",
        "fortitude",
      ]),
    );
  });

  test("converte e valida resultados de rolagem para os seis atributos", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      attributeMethod: "roll",
      attributeRolls: {
        strength: 18,
        dexterity: 16,
        constitution: 14,
        intelligence: 14,
        wisdom: 12,
        charisma: 10,
      },
      intelligenceSkills: ["knowledge", "religion"],
    });

    expect(result.valid).toBe(true);
    expect(result.pointBuy).toBeNull();
    expect(result.baseAttributes).toEqual({
      strength: 4,
      dexterity: 3,
      constitution: 2,
      intelligence: 2,
      wisdom: 1,
      charisma: 0,
    });
  });

  test("rejeita distribuição de atributos acima do orçamento", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      baseAttributes: {
        strength: 4,
        dexterity: 4,
        constitution: 4,
        intelligence: 4,
        wisdom: 4,
        charisma: 4,
      },
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "A distribuição ultrapassa os pontos disponíveis.",
    );
  });

  test("exige o número correto de perícias da classe e de Inteligência", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      classSkills: ["fight"],
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "Escolha 3 perícia(s) entre as opções da classe.",
    );
  });

  test("valida as escolhas de origem e impede benefícios fora do catálogo", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      originPowers: ["power-that-does-not-belong-to-origin"],
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "Um ou mais poderes não fazem parte dos benefícios da origem.",
    );
  });

  test("aplica Carisma de Abençoado no 1º nível do Paladino sem tratá-lo como atributo-chave", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      classId: "paladin",
      worshipGood: true,
      baseAttributes: {
        strength: 2,
        dexterity: 1,
        constitution: 2,
        intelligence: 0,
        wisdom: 1,
        charisma: 2,
      },
      classSkills: ["diplomacy", "athletics"],
      intelligenceSkills: [],
    });

    expect(result.valid).toBe(true);
    expect(result.derivedStats.maximumMana).toBe(5);
  });

  test("aplica os benefícios especiais da origem Amnésico", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      originId: "amnesiac",
      originSkills: [],
      originPowers: [],
      originSpecialSelections: {
        gameMasterSkill: "medicine",
        gameMasterPower: "sortudo",
      },
    });

    expect(result.valid).toBe(true);
    expect(result.originBenefits).toMatchObject({
      skills: ["medicine"],
      powers: ["sortudo", "gradual-memories"],
    });
  });

  test("exige que o Paladino escolha uma divindade ou cultue o bem", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      classId: "paladin",
      worshipGood: false,
      classSkills: ["diplomacy", "athletics"],
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "O Paladino deve escolher uma divindade ou cultuar o bem.",
    );
  });

  test("rejeita uma divindade incompatível com raça e classe", () => {
    const result = validateCharacterCreation({
      ...validHumanDraft,
      raceId: "trog",
      flexibleAttributes: [],
      deityId: "allihanna",
      deityPowers: ["compreender-os-ermos"],
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "A raça ou a classe do personagem não permite esta devoção.",
    );
  });
});

import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";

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
  classSkillGroupSelections: { 0: "aim" },
  classSkills: ["fight", "athletics"],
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

describe("features/character-sheet/lib/rules/creation-validation.js", () => {
  describe(".validateCharacterCreation()", () => {
    test("Valida uma ficha humana de 1º nível e calcula os valores derivados", () => {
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
          "aim",
          "fight",
          "athletics",
          "medicine",
          "acrobatics",
          "deception",
        ]),
      );
    });

    test("Aplica Vitalidade aos PV e Fortitude na criação inicial", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        versatilitySkills: ["acrobatics"],
        versatilityPower: "vitalidade",
      });

      expect(result.valid).toBe(true);
      expect(result.derivedStats.maximumHitPoints).toBe(23);
      expect(result.skillScores.fortitude).toBe(6);
    });

    test("Valida Especialista do Ladino durante a criação inicial", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        classId: "rogue",
        classSkillGroupSelections: {},
        classSkills: [
          "acrobatics",
          "athletics",
          "performance",
          "ride",
          "knowledge",
          "diplomacy",
          "deception",
          "stealth",
        ],
        versatilitySkills: ["perception", "aim"],
        classFeatureChoices: { specialistSkillIds: ["stealth"] },
      });

      expect(result.valid).toBe(true);
    });

    test("Valida o Protótipo inicial do Inventor durante a criação", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        classId: "inventor",
        classSkillGroupSelections: {},
        classSkills: ["knowledge", "diplomacy", "fortitude", "initiative"],
        skillSpecializations: { fixedClassSkills: "armeiro" },
        versatilitySkills: ["acrobatics", "deception"],
        classFeatureChoices: {
          prototype: {
            type: "superior-item",
            description: "Besta superior",
          },
        },
      });

      expect(result.valid).toBe(true);
    });

    test("Inclui perícias adicionais concedidas pela raça e por Inteligência", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        raceId: "kliren",
        flexibleAttributes: [],
        raceSelections: { vanguardCraftSpecialization: "Armeiro" },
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

    test("Converte e valida resultados de rolagem para os seis atributos", () => {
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

    test("Distribui resultados rolados sem repetir a mesma ocorrência", () => {
      const rolledAttributeResults = [
        { id: "rolled-attribute-1", roll: 16 },
        { id: "rolled-attribute-2", roll: 8 },
        { id: "rolled-attribute-3", roll: 15 },
        { id: "rolled-attribute-4", roll: 18 },
        { id: "rolled-attribute-5", roll: 10 },
        { id: "rolled-attribute-6", roll: 9 },
      ];
      const result = validateCharacterCreation({
        ...validHumanDraft,
        attributeMethod: "roll",
        rolledAttributeResults,
        rolledAttributeAssignments: {
          strength: "rolled-attribute-4",
          dexterity: "rolled-attribute-1",
          constitution: "rolled-attribute-3",
          intelligence: "rolled-attribute-5",
          wisdom: "rolled-attribute-2",
          charisma: "rolled-attribute-6",
        },
      });

      expect(result.valid).toBe(true);
      expect(result.baseAttributes).toEqual({
        strength: 4,
        dexterity: 3,
        constitution: 2,
        intelligence: 0,
        wisdom: -1,
        charisma: -1,
      });
    });

    test("Rejeita a atribuição da mesma ocorrência de rolagem a mais de um atributo", () => {
      const rolledAttributeResults = Array.from({ length: 6 }, (_, index) => ({
        id: `rolled-attribute-${index + 1}`,
        roll: 18,
      }));
      const result = validateCharacterCreation({
        ...validHumanDraft,
        attributeMethod: "roll",
        rolledAttributeResults,
        rolledAttributeAssignments: {
          strength: "rolled-attribute-1",
          dexterity: "rolled-attribute-1",
          constitution: "rolled-attribute-1",
          intelligence: "rolled-attribute-1",
          wisdom: "rolled-attribute-1",
          charisma: "rolled-attribute-1",
        },
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Cada resultado rolado deve ser atribuído a um único atributo.",
      );
    });

    test("Rejeita distribuição de atributos acima do orçamento", () => {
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

    test("Exige o número correto de perícias da classe e de Inteligência", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        classSkills: ["fight"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Escolha 2 perícia(s) entre as opções da classe.",
      );
    });

    test("Valida as escolhas de origem e impede benefícios fora do catálogo", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originPowers: ["power-that-does-not-belong-to-origin"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Um ou mais poderes não fazem parte dos benefícios da origem.",
      );
    });

    test("Aplica Carisma de Abençoado no 1º nível do Paladino sem tratá-lo como atributo-chave", () => {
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

    test("Aplica os benefícios especiais da origem Amnésico", () => {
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

    test("Exige que o Paladino escolha uma divindade ou cultue o bem", () => {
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

    test("Permite ao Paladino escolher dois poderes concedidos por Abençoado", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        classId: "paladin",
        deityId: "valkaria",
        deityPowers: ["almejar-o-impossivel", "armas-da-ambicao"],
        classSkills: ["animalHandling", "athletics"],
      });

      expect(result.errors).not.toContain(
        "Escolha 2 poder(es) concedido(s) pela divindade.",
      );
    });

    test("Rejeita uma divindade incompatível com raça e classe", () => {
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

    test("Impede que uma perícia seja escolhida em mais de uma origem da ficha", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        versatilitySkills: ["athletics", "deception"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Perícia(s) selecionada(s) mais de uma vez: Atletismo.",
      );
    });

    test("Permite Ofício mais de uma vez quando cada especialização é diferente", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "artisan",
        classSkills: ["fight", "craft"],
        originSkills: ["craft"],
        originPowers: ["fruits-of-labor"],
        skillSpecializations: {
          classSkills: "armeiro",
          originSkills: "alquimista",
        },
      });

      expect(result.valid).toBe(true);
    });

    test("Permite dois treinamentos de Ofício na mesma fonte com ofícios diferentes", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        versatilitySkills: ["craft", "craft"],
        skillSpecializations: { versatilitySkills: ["armorer", "Cartografia"] },
      });

      expect(result.valid).toBe(true);
    });

    test("Rejeita dois Ofícios iguais na mesma fonte ou com um deles vazio", () => {
      const repeated = validateCharacterCreation({
        ...validHumanDraft,
        versatilitySkills: ["craft", "craft"],
        skillSpecializations: { versatilitySkills: ["armorer", "Armeiro"] },
      });
      const missing = validateCharacterCreation({
        ...validHumanDraft,
        versatilitySkills: ["craft", "craft"],
        skillSpecializations: { versatilitySkills: ["armorer"] },
      });

      expect(repeated.valid).toBe(false);
      expect(missing.valid).toBe(false);
    });

    test("Rejeita treinamentos de Ofício sem especializações distintas", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "artisan",
        classSkills: ["fight", "craft"],
        originSkills: ["craft"],
        originPowers: ["fruits-of-labor"],
        skillSpecializations: {
          classSkills: "Armeiro",
          originSkills: "armeiro",
        },
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Cada treinamento em Ofício deve ter uma especialização informada e diferente das demais.",
      );
    });

    test("Permite repetir poderes explicitamente repetíveis, como Foco em Perícia", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "guild-member",
        classSkills: ["fight", "war"],
        originSkills: ["diplomacy"],
        originPowers: ["foco-em-pericia"],
        versatilitySkills: ["acrobatics"],
        versatilityPower: "foco-em-pericia",
      });

      expect(result.valid).toBe(true);
    });

    test("Permite repetir Foco em Arma quando escolhido por fontes diferentes", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "soldier",
        classSkills: ["fight", "war"],
        originSkills: ["fortitude"],
        originPowers: [],
        originSpecialSelections: { combatPower: "foco-em-arma" },
        versatilitySkills: ["acrobatics"],
        versatilityPower: "foco-em-arma",
      });

      expect(result.errors).not.toContain(
        "Poder(es) selecionado(s) mais de uma vez: Foco em Arma.",
      );
    });

    test("Impede repetir um poder que não permite escolhas múltiplas", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "artist",
        classSkills: ["fight", "war"],
        originSkills: ["performance"],
        originPowers: ["sortudo"],
        versatilitySkills: ["acrobatics"],
        versatilityPower: "sortudo",
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Poder(es) selecionado(s) mais de uma vez: Sortudo.",
      );
    });

    test("Permite selecionar Conhecimento uma única vez, sem especializações", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "scholar",
        originSkills: ["knowledge"],
        originPowers: ["educated-guess"],
      });

      expect(result.valid).toBe(true);
      expect(result.trainedSkills).toContain("knowledge");
    });

    test("Impede selecionar Conhecimento em mais de uma fonte", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        classId: "arcanist",
        classChoices: { magicPath: "wizard" },
        baseAttributes: {
          ...validHumanDraft.baseAttributes,
          intelligence: 1,
        },
        classSkills: ["knowledge", "diplomacy"],
        intelligenceSkills: ["knowledge"],
        originSkills: ["medicine"],
        originPowers: ["church-member"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Perícia(s) selecionada(s) mais de uma vez: Conhecimento.",
      );
    });

    test("Permite selecionar mais de uma vez um poder marcado como repetível", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "merchant",
        originSkills: [],
        originPowers: ["proficiencia", "proficiencia"],
      });

      expect(result.valid).toBe(true);
    });

    test("Não trata Vitalidade como repetível na edição Jogo do Ano v1.2", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "slave",
        classSkills: ["fight", "war"],
        originSkills: ["athletics"],
        originPowers: ["vitalidade"],
        versatilitySkills: ["acrobatics"],
        versatilityPower: "vitalidade",
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "Poder(es) selecionado(s) mais de uma vez: Vitalidade.",
      );
    });

    test("Aplica Defesa e penalidade combinada de armadura e escudo", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        equipment: {
          armorId: "chainmail",
          shieldId: "heavy-shield",
          items: [],
        },
      });

      expect(result.valid).toBe(true);
      expect(result.derivedStats.defense).toBe(18);
      expect(result.equipmentLoad).toMatchObject({
        armorPenalty: -4,
        carriedSpaces: 7,
        carryingCapacity: 16,
        overloaded: false,
      });
      expect(result.skillScores.acrobatics).toBe(0);
    });
  });
});

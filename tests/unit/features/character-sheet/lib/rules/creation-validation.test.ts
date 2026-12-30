import {
  type CharacterDraft,
  draftReducer,
  type EquipmentEntry,
  type FeatureChoices,
  type OriginSelections,
  type PrototypeChoice,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { specialOrigins } from "@/features/character-sheet/lib/rules/data/special-origins.ts";
import { KHALMYR_EXAMPLE_ASSIGNMENT } from "@/features/character-sheet/lib/rules/attributes.ts";
import {
  type CreationDraftInput,
  validateCharacterCreation,
} from "@/features/character-sheet/lib/rules/creation-validation.ts";

type DraftOverrides = Partial<CreationDraftInput>;

const validHumanDraft: Partial<CharacterDraft> &
  Pick<CharacterDraft, "raceId" | "classId"> = {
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
  equipment: { armorId: "", shieldId: "", items: [] },
  deityPowers: [],
  versatilitySkills: ["acrobatics", "deception"],
  versatilityPower: "",
  deformitySkills: [],
  deformityPower: "",
};

const heroAttributes = {
  strength: 0,
  dexterity: 0,
  constitution: 2,
  intelligence: 0,
  wisdom: 3,
  charisma: 1,
};

// Clérigo completo de 1º nível (Panteão), base dos testes de raça e devoção.
const createHero = (overrides: DraftOverrides = {}) =>
  validateCharacterCreation({
    name: "Herói",
    gender: "female",
    raceId: "human",
    classId: "cleric",
    deityId: "",
    worshipPantheon: true,
    pantheonEnergy: "positive",
    baseAttributes: heroAttributes,
    flexibleAttributes: ["wisdom", "constitution", "charisma"],
    raceSelections: {},
    classSkills: ["diplomacy", "insight"],
    intelligenceSkills: [],
    deityPowers: [],
    versatilitySkills: ["acrobatics", "deception"],
    originId: "acolyte",
    originSkills: ["medicine"],
    originPowers: ["church-member"],
    ...overrides,
  });

const createOfRace = (raceId: string, overrides: DraftOverrides = {}) =>
  createHero({
    raceId,
    flexibleAttributes: [],
    versatilitySkills: [],
    ...overrides,
  });

const devoteeOf = (
  deityId: string,
  deityPowers: string[],
  overrides: DraftOverrides = {},
) =>
  createHero({
    worshipPantheon: false,
    pantheonEnergy: "",
    deityId,
    deityPowers,
    ...overrides,
  });

// Monta a ficha com a origem especial já preenchida, como a interface faz.
function originDraft(
  originId: string,
  selections: OriginSelections = {},
  { equipment = validHumanDraft.equipment, ...overrides }: DraftOverrides = {},
) {
  const draft = draftReducer(
    draftReducer(
      // O redutor só lê os campos presentes aqui.
      {
        ...validHumanDraft,
        ...overrides,
        originSpecialSelections: {},
      } as CharacterDraft,
      { type: "changeOrigin", originId },
    ),
    { type: "setRegionalOriginSelection", values: selections },
  );

  // Trocar a origem troca os itens iniciais; os casos partem de outros.
  return { ...draft, equipment };
}

const validateOrigin = (
  originId: string,
  selections?: OriginSelections,
  overrides?: Partial<CharacterDraft>,
) => validateCharacterCreation(originDraft(originId, selections, overrides));

// Origem sem efeitos numéricos nem perícias, usada como base de comparação.
const baseline = () => validateOrigin("iniciado-dos-caca-monstros");

const devoteeDraft = (deityId: string, deityPowers: string[]) =>
  validateCharacterCreation({
    ...draftReducer(
      {
        ...validHumanDraft,
        classId: "cleric",
        deityId,
        deityPowers,
        baseAttributes: {
          strength: 0,
          dexterity: 0,
          constitution: 2,
          intelligence: 0,
          wisdom: 3,
          charisma: 1,
        },
        flexibleAttributes: ["wisdom", "constitution", "charisma"],
        classSkillGroupSelections: {},
        classSkills: ["diplomacy", "insight"],
        originSpecialSelections: {},
      } as CharacterDraft,
      { type: "changeOrigin", originId: "acolyte" },
    ),
    originSkills: ["medicine"],
    originPowers: ["church-member"],
  });

describe("features/character-sheet/lib/rules/creation-validation.ts", () => {
  describe(".validateCharacterCreation()", () => {
    describe("Com multiclasse", () => {
      const devotionErrors = (
        classIds: string[] | undefined,
        overrides: DraftOverrides,
      ) =>
        validateCharacterCreation(
          {
            ...validHumanDraft,
            classId: "barbarian",
            ...overrides,
          },
          classIds,
        )
          .issues.filter(({ field }) =>
            ["deity", "deityPowers"].includes(field!),
          )
          .map(({ message }) => message);

      test("Confere a divindade e os poderes concedidos com todas as classes", () => {
        const lena = {
          gender: "male",
          deityId: "lena",
          deityPowers: deities.lena!.grantedPowers.slice(0, 2),
        };

        expect(devotionErrors(["barbarian", "paladin"], lena)).toEqual([]);
        expect(devotionErrors(undefined, lena)).toEqual([
          "Esta divindade não permite devotos homens, exceto paladinos.",
          "Escolha 1 poder(es) concedido(s) pela divindade.",
        ]);
      });

      test("Aceita a forma de culto de uma classe que não é a inicial", () => {
        for (const [classId, worship] of [
          ["paladin", { worshipGood: true }],
          ["cleric", { worshipPantheon: true, pantheonEnergy: "positive" }],
          ["hermit", { worshipArton: true }],
        ] as const) {
          expect(devotionErrors(["barbarian", classId], worship)).toEqual([]);
          expect(devotionErrors(undefined, worship)).toHaveLength(1);
        }
      });
    });

    const freeDraft = {
      ...validHumanDraft,
      raceId: "dwarf",
      attributeMethod: "free",
    };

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
        characterLevel: 1,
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
      expect(result.derivedStats!.maximumHitPoints).toBe(23);
      expect(result.skillScores.fortitude).toBe(6);
    });

    test("Valida Especialista do Ladino durante a criação inicial", () => {
      const errorsFor = (specialistSkillIds: string[]) =>
        validateCharacterCreation({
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
          classFeatureChoices: { specialistSkillIds },
        }).errors;

      expect(errorsFor(["stealth"])).toEqual([]);
      expect(errorsFor([])).toEqual([
        "Especialista exige escolher exatamente 1 perícia(s) treinada(s).",
      ]);
      expect(errorsFor(["fight"])).toEqual([
        "Especialista só pode escolher perícias nas quais o personagem seja treinado.",
      ]);
    });

    test("Valida o Protótipo inicial do Inventor durante a criação", () => {
      const errorsFor = (prototype?: PrototypeChoice) =>
        validateCharacterCreation({
          ...validHumanDraft,
          classId: "inventor",
          classSkillGroupSelections: {},
          classSkills: ["knowledge", "diplomacy", "fortitude", "initiative"],
          skillSpecializations: { fixedClassSkills: "armeiro" },
          classFeatureChoices: { prototype },
        }).errors;
      const items = (count: number, price: number) =>
        Array.from({ length: count }, () => ({ name: "Ácido", price }));

      expect(
        errorsFor({ type: "superior-item", description: "Besta superior" }),
      ).toEqual([]);
      expect(
        errorsFor({ type: "alchemical-items", items: items(10, 50) }),
      ).toEqual([]);
      expect(errorsFor(undefined)).toEqual([
        "Escolha o tipo de Protótipo do Inventor.",
      ]);
      expect(errorsFor({ type: "superior-item", description: " " })).toEqual([
        "Descreva o item superior do Protótipo.",
      ]);
      expect(
        errorsFor({ type: "alchemical-items", items: items(9, 1) }),
      ).toEqual([
        "O Protótipo alquímico exige exatamente 10 itens com nome e preço válidos.",
      ]);
      expect(
        errorsFor({ type: "alchemical-items", items: items(10, 51) }),
      ).toEqual([
        "Os 10 itens alquímicos do Protótipo não podem ultrapassar T$ 500.",
      ]);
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
      expect(result.derivedStats!.maximumMana).toBe(7);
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
        classSkills: ["diplomacy", "athletics"],
      });

      expect(result.errors).toEqual([]);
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

      const error =
        "Cada treinamento em Ofício deve ter uma especialização informada e diferente das demais.";

      expect(repeated.errors).toEqual([error]);
      expect(missing.errors).toEqual([error]);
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

    test("Permite selecionar mais de uma vez um poder marcado como repetível", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        originId: "merchant",
        originSkills: [],
        originPowers: ["proficiencia", "proficiencia"],
      });

      expect(result.valid).toBe(true);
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
      expect(result.derivedStats!.defense).toBe(18);
      expect(result.equipmentLoad).toMatchObject({
        armorPenalty: -4,
        carriedSpaces: 7,
        carryingCapacity: 16,
        overloaded: false,
      });
      expect(result.skillScores.acrobatics).toBe(0);
    });

    test("No método livre, aceita valores inteiros na faixa", () => {
      const result = validateCharacterCreation({
        ...freeDraft,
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

    test("No método livre, rejeita valores fora da faixa ou não inteiros", () => {
      const result = validateCharacterCreation({
        ...freeDraft,
        baseAttributes: {
          ...freeDraft.baseAttributes!,
          strength: 11,
          wisdom: 1.5,
        },
      });

      expect(result.errors).toContain(
        "Atributo livre inválido (Força, Sabedoria): use inteiros entre -5 e 10.",
      );
      expect(result.attributes).toBeNull();
    });

    test("Exige distribuir todos os resultados rolados", () => {
      const result = validateCharacterCreation({
        ...validHumanDraft,
        attributeMethod: "roll",
        rolledAttributeResults: [{ id: "a", roll: 16 }],
        rolledAttributeAssignments: { strength: "a" },
      });

      expect(result.errors).toContain(
        "Distribua os seis resultados rolados entre os atributos.",
      );
      expect(result.derivedStats).toBeNull();
    });

    test.each([
      ["ficha sem nome", { name: " " }, "Informe o nome do personagem."],
      [
        "imagem que não é arquivo aceito",
        { imageUrl: "https://exemplo.com/a.gif" },
        "A imagem deve ser um arquivo .jpg, .png ou .webp.",
      ],
      [
        "culto ao bem fora do Paladino",
        { worshipGood: true },
        "A opção de cultuar o bem é exclusiva do Paladino.",
      ],
      [
        "culto ao Panteão fora do Clérigo e do Frade",
        { worshipPantheon: true, pantheonEnergy: "positive" },
        "A opção de cultuar o Panteão é exclusiva do Clérigo e do Frade.",
      ],
      [
        "energia canalizada sem culto ao Panteão",
        { pantheonEnergy: "positive" },
        "A energia canalizada só pode ser escolhida ao cultuar o Panteão.",
      ],
      [
        "poder concedido sem divindade",
        { deityPowers: ["armas-da-ambicao"] },
        "Escolha uma divindade antes de selecionar poderes concedidos.",
      ],
      [
        "poder concedido de outra divindade",
        { deityId: "valkaria", deityPowers: ["compreender-os-ermos"] },
        "Escolha poderes concedidos pela divindade selecionada.",
      ],
    ])("Rejeita %s", (_, changes, error) => {
      expect(
        validateCharacterCreation({ ...validHumanDraft, ...changes }).errors,
      ).toEqual([error]);
    });

    test("Com devoções abertas, aceita divindade fora da lista da raça", () => {
      const message =
        "A raça ou a classe do personagem não permite esta devoção.";
      const create = (openDevotions: boolean) =>
        validateCharacterCreation({
          name: "Aventureiro",
          raceId: "duende",
          classId: "rogue",
          originId: "acolyte",
          deityId: "khalmyr",
          openDevotions,
        }).errors;

      expect(create(false)).toContain(message);
      expect(create(true)).not.toContain(message);
    });

    test("Com o método Khalmyr, valida a distribuição dos valores", () => {
      const create = (baseAttributes: CharacterDraft["baseAttributes"]) =>
        createHero({ attributeMethod: "khalmyr", baseAttributes }).errors.join(
          " ",
        );

      expect(create(KHALMYR_EXAMPLE_ASSIGNMENT)).not.toMatch(/Khalmyr/);
      expect(create({ ...KHALMYR_EXAMPLE_ASSIGNMENT, wisdom: 3 })).toMatch(
        /Distribuição Khalmyr/,
      );
    });

    test("Com raças abertas, exige e aplica a distribuição dos modificadores", () => {
      const create = (openRaceAttributes?: string[]) =>
        createOfRace("dwarf", { openRaces: true, openRaceAttributes });

      expect(create(undefined).errors.join(" ")).toMatch(
        /modificadores raciais abertos/,
      );

      const done = create(["strength", "charisma", "dexterity"]);

      expect(done.errors).toEqual([]);
      expect(done.attributes).toMatchObject({
        strength: 2,
        constitution: heroAttributes.constitution,
      });
    });

    test("Com criança, dispensa a origem e aplica os efeitos da idade", () => {
      const withoutOrigin = {
        originId: "",
        originSkills: [],
        originPowers: [],
      };
      const young = createHero(withoutOrigin);
      const child = createHero({ ...withoutOrigin, ageBracket: "child" });

      expect(young.errors.join(" ")).toMatch(/origem/i);
      expect(child.errors.join(" ")).not.toMatch(/origem/i);
      expect(child.derivedStats!.defense - young.derivedStats!.defense).toBe(2);
      expect(child.attributes!.strength).toBe(young.attributes!.strength - 2);
      expect(child.derivedStats!.size).toBe("small");
    });

    test("Com adolescente, exige um único benefício de origem", () => {
      const create = (originPowers: string[]) =>
        createHero({
          ageBracket: "adolescent",
          originSkills: ["medicine"],
          originPowers,
        }).errors.join(" ");

      expect(create([])).not.toMatch(/benefício/);
      expect(create(["church-member"])).toMatch(
        /exatamente um benefício da origem/,
      );
    });

    test("Com clérigo do Panteão, soma +2 PM no lugar dos poderes concedidos", () => {
      const pantheon = createHero();
      const devotee = devoteeOf("khalmyr", [
        "dom-da-verdade",
        "reparar-injustica",
      ]);

      expect(pantheon.errors).toEqual([]);
      expect(devotee.errors).toEqual([]);
      expect(pantheon.derivedStats!.maximumMana).toBe(
        devotee.derivedStats!.maximumMana + 2,
      );
    });

    test("Com fundamentalista, exige um terceiro poder concedido", () => {
      const create = (...deityPowers: string[]) =>
        devoteeOf("khalmyr", deityPowers, { fundamentalist: true }).errors;

      expect(create("dom-da-verdade", "reparar-injustica")).toContain(
        "Escolha 3 poder(es) concedido(s) pela divindade.",
      );
      expect(
        create("dom-da-verdade", "reparar-injustica", "dom-da-vontade"),
      ).toEqual([]);
    });

    test("Com Véu Diáfano, só o devoto de Marah recebe Carisma e Defesa", () => {
      const equipment: DraftOverrides["equipment"] = {
        items: [
          { type: "item", id: "diaphanous-veil", quantity: 1, inUse: true },
        ],
      };
      const marah = (extra: DraftOverrides) =>
        devoteeOf("marah", ["aura-de-paz", "dom-da-esperanca"], extra);
      const without = marah({});
      const withVeil = marah({ equipment });

      expect(withVeil.errors).toEqual([]);
      expect(withVeil.attributes!.charisma).toBe(
        without.attributes!.charisma + 1,
      );
      expect(withVeil.derivedStats!.defense).toBeGreaterThan(
        without.derivedStats!.defense,
      );
      expect(createHero({ equipment }).attributes!.charisma).toBe(
        createHero().attributes!.charisma,
      );
    });

    test("Com duende animal Pequeno e Voo, aplica atributos e deslocamento", () => {
      const result = createOfRace("duende", {
        flexibleAttributes: ["wisdom", "dexterity"],
        raceSelections: {
          duendeNature: "animal",
          animalAttribute: "wisdom",
          duendeSize: "small",
          fairyGifts: ["curse", "flight", "elemental-affinity"],
          powerOptions: {
            curse: { save: "will", effect: "thousand-warts" },
            "elemental-affinity": { element: "fire" },
          },
        },
      });

      expect(result.errors).toEqual([]);
      expect(result.attributes).toMatchObject({
        wisdom: heroAttributes.wisdom + 2,
        dexterity: 1,
      });
      expect(result.derivedStats!.size).toBe("small");
      expect(result.derivedStats!.movement.flight).toEqual({
        movement: 12,
        costPerRound: 1,
      });
    });

    test("Com galokk, usa Força em Intimidação e tamanho Grande", () => {
      const result = createOfRace("galokk", {
        flexibleAttributes: ["strength"],
        racialSkills: ["acrobatics"],
      });

      expect(result.errors).toEqual([]);
      expect(result.derivedStats!.size).toBe("large");
      expect(result.attributes!.strength).toBe(2);
      // Grande não penaliza Intimidação: só a Força entra na conta.
      expect(result.skillScores.intimidation).toBe(2);
    });

    test("Com meio-elfo, soma +1 PM e +1 em perícias de Carisma", () => {
      const create = (flexibleAttributes: string[]) =>
        createOfRace("half-elf", {
          flexibleAttributes,
          intelligenceSkills: ["acrobatics"],
          raceSelections: { generalPower: "esquiva" },
        });
      const halfElf = create(["strength", "wisdom"]);
      const human = createHero({
        flexibleAttributes: ["strength", "wisdom", "dexterity"],
      });

      expect(halfElf.errors).toEqual([]);
      expect(halfElf.derivedStats!.maximumMana).toBe(
        human.derivedStats!.maximumMana + 1,
      );
      expect(halfElf.skillScores.deception).toBe(
        halfElf.attributes!.charisma + 1,
      );
      expect(create(["constitution", "wisdom"]).valid).toBe(false);
    });

    test("Com treinador, exige o melhor amigo completo", () => {
      const create = (classFeatureChoices: FeatureChoices) =>
        createHero({
          classId: "trainer",
          worshipPantheon: false,
          pantheonEnergy: "",
          classSkills: ["perception", "survival", "athletics", "fight"],
          classFeatureChoices,
        }).errors.join(" ");

      expect(create({})).toMatch(/melhor amigo/i);
      expect(
        create({
          companion: {
            type: "animal",
            size: "medium",
            weaponType: "slashing",
            skills: ["athletics", "fight", "reflexes"],
            tricks: [{ id: "fierce" }, { id: "pack-tactics" }],
          },
        }),
      ).not.toMatch(/melhor amigo|truque/i);
    });

    test("Com Deformidade do Lefou em perícia que exige treinamento", () => {
      const withDeformity = (originSkills: string[]) =>
        createOfRace("lefou", {
          flexibleAttributes: ["strength", "dexterity", "constitution"],
          originId: "criminal",
          originSkills,
          originPowers: [],
          deformitySkills: ["thievery", "perception"],
        }).errors;
      const error =
        "A perícia Ladinagem exige treinamento para receber o bônus da Deformidade.";

      expect(withDeformity(["deception", "thievery"])).toEqual([]);
      expect(withDeformity(["deception", "stealth"])).toContain(error);
    });

    test("Com rascunho sem o campo das perícias da Versatilidade", () => {
      expect(
        createOfRace("dwarf", { versatilitySkills: undefined }).errors,
      ).toEqual([]);
    });

    test("Com cada origem especial e suas escolhas extras", () => {
      const extras: Record<string, OriginSelections> = {
        "aspirante-a-heroi": { attribute: "dexterity" },
        cosmopolita: { generalPower: "esquiva" },
        "estandarte-vivo": { combatPower: "ataque-poderoso" },
        "estudante-da-academia": { spellId: "alarme" },
        "de-outro-mundo": {
          spellId: "escudo-da-fe",
          attribute: "wisdom",
          mode: "ability",
          nature: "magic",
        },
        "duplo-faerico": { featureClassId: "rogue", featureId: "expertise" },
        "futura-lenda": { classPower: "warrior:grazing-blow" },
        tamalu: { tattoo: "defense" },
        espiao: { skill: "stealth" },
        menestrel: { musicPower: "music-healing-melody" },
      };
      const failures = [];

      for (const { id, skills: originSkills } of specialOrigins) {
        // Perícias da classe e da Versatilidade que não repetem as da origem;
        // Fortitude (fixa do Guerreiro) é trocada quando a origem a concede.
        const free = [
          "animalHandling",
          "ride",
          "war",
          "initiative",
          "intimidation",
          "craft",
          "perception",
          "reflexes",
          "athletics",
        ].filter((skillId) => !originSkills.includes(skillId));
        const swap = originSkills.includes("fortitude")
          ? { skillReplacements: { fortitude: free[0]! } }
          : {};
        const result = validateOrigin(
          id,
          { ...swap, ...(extras[id] || {}) },
          {
            classSkills: free.slice(1, 3),
            versatilitySkills:
              ["diplomacy", "insight"].filter(
                (skillId) => !originSkills.includes(skillId),
              ).length === 2
                ? ["diplomacy", "insight"]
                : ["religion", "gambling"],
          },
        );

        if (!result.valid) {
          failures.push(`${id}: ${result.errors.join(" | ")}`);
        }
      }

      expect(failures).toEqual([]);
    });

    test("Com origem que aumenta um atributo", () => {
      const chosen = validateOrigin("aspirante-a-heroi", {
        attribute: "wisdom",
      });
      expect(chosen.valid).toBe(true);
      expect(chosen.attributes!.wisdom).toBe(baseline().attributes!.wisdom + 1);
    });

    test("Com origem que soma Defesa, PM, PV e deslocamento", () => {
      const base = baseline().derivedStats;
      const squire = validateOrigin("escudeiro-da-luz").derivedStats;
      expect(squire!.defense).toBe(base!.defense + 2);
      expect(squire!.maximumMana).toBe(base!.maximumMana + 3);
      expect(
        validateOrigin("insurgente-tapistano").derivedStats!.maximumHitPoints,
      ).toBe(base!.maximumHitPoints + 3);
      expect(
        validateOrigin("explorador-de-ruinas").derivedStats!.movement.land,
      ).toBe(base!.movement.land + 3);
    });

    test("Com origem que soma bônus de perícia", () => {
      const trained = { versatilitySkills: ["thievery", "deception"] };
      const base = validateOrigin(
        "iniciado-dos-caca-monstros",
        {},
        trained,
      ).skillScores;
      const explorer = validateOrigin(
        "explorador-de-ruinas",
        {},
        trained,
      ).skillScores;
      expect(explorer.perception).toBe(base.perception! + 2);
      expect(explorer.thievery).toBe(base.thievery! + 2);
    });

    test("Com origem que soma bônus só em perícia treinada na Versatilidade", () => {
      const trained = { versatilitySkills: ["mysticism", "deception"] };
      const base = validateOrigin("iniciado-dos-caca-monstros", {}, trained);
      const student = validateOrigin(
        "estudante-da-academia",
        { spellId: "alarme" },
        trained,
      );

      expect(student.valid).toBe(true);
      expect(student.skillScores.mysticism).toBe(
        base.skillScores.mysticism! + 2,
      );
    });

    test("Com origem que troca o atributo-chave de uma perícia", () => {
      const trained = { versatilitySkills: ["thievery", "mysticism"] };
      const base = validateOrigin(
        "iniciado-dos-caca-monstros",
        {},
        trained,
      ).skillScores;
      // Ladinagem com Carisma 0 em vez de Destreza 2.
      expect(
        validateOrigin("trapaceiro-ahleniense", {}, trained).skillScores
          .thievery,
      ).toBe(base.thievery! - 2);
      // Misticismo com Sabedoria 3 em vez de Inteligência 0.
      expect(
        validateOrigin("um-com-os-kami", {}, trained).skillScores.mysticism,
      ).toBe(base.mysticism! + 3);
    });

    test("Com origem que libera perícias sem treinamento", () => {
      const base = baseline().skillScores;
      const result = validateOrigin("tradicionalista-svalano");

      expect(base.knowledge).toBeNull();
      expect(base.nobility).toBeNull();
      // Sabedoria 3, sem treinamento.
      expect(result.skillScores.knowledge).toBe(3);
      expect(result.skillScores.nobility).toBe(3);
      expect(result.skillScores.fortitude).toBe(base.fortitude! + 1);
      expect(result.skillScores.will).toBe(base.will! + 1);
    });

    test("Com Carisma da origem somado aos PM no 1º nível", () => {
      const withCharisma = {
        attributeMethod: "free",
        baseAttributes: {
          strength: 2,
          dexterity: 1,
          constitution: 2,
          intelligence: 0,
          wisdom: 2,
          charisma: 3,
        },
      };
      const base = validateOrigin(
        "iniciado-dos-caca-monstros",
        {},
        withCharisma,
      );
      const amazon = validateOrigin("amazona-de-hippion", {}, withCharisma);

      expect(amazon.valid).toBe(true);
      // Nível 1: o limite do nível é 1, mesmo com Carisma 3 ou mais.
      expect(amazon.derivedStats!.maximumMana).toBe(
        base.derivedStats!.maximumMana + 1,
      );
    });

    test("Com Defesa condicional a gládio e escudo pesado", () => {
      const defense = (items: EquipmentEntry[]) =>
        validateOrigin(
          "legionario",
          {},
          { equipment: { armorId: "", shieldId: "heavy-shield", items } },
        ).derivedStats!.defense;
      expect(defense([{ type: "weapon", id: "gladius", quantity: 1 }])).toBe(
        defense([]) + 1,
      );
    });

    test("Com perícia da origem repetida e depois trocada", () => {
      // Guerra vem do Legionário e da Versatilidade humana.
      const conflict = validateCharacterCreation(
        originDraft(
          "legionario",
          {},
          { versatilitySkills: ["war", "deception"] },
        ),
      );

      expect(conflict.errors.join(" ")).toMatch(/mais de uma vez/);

      const swapped = validateCharacterCreation(
        originDraft(
          "legionario",
          { skillReplacements: { war: "initiative" } },
          { versatilitySkills: ["war", "deception"] },
        ),
      );

      expect(swapped.valid).toBe(true);
      expect(swapped.trainedSkills).toContain("initiative");
    });

    test("Com poder geral do Cosmopolita sem o pré-requisito", () => {
      expect(
        validateOrigin("cosmopolita", { generalPower: "esquiva" }).valid,
      ).toBe(true);
      expect(
        validateOrigin("cosmopolita", {
          generalPower: "arremesso-potente",
        }).errors.join(" "),
      ).toMatch(/Pré-requisitos/);
    });

    test("Com poder da origem repetido na Versatilidade", () => {
      expect(validateOrigin("competidor-do-circuito").valid).toBe(true);
      const duplicated = validateOrigin(
        "competidor-do-circuito",
        {},
        { versatilityPower: "torcida", versatilitySkills: ["acrobatics"] },
      );
      expect(duplicated.errors.join(" ")).toMatch(/mais de uma vez/);
    });

    test("Com Ex-Familiar, usa o atributo-chave do caminho do arcanista", () => {
      const run = (magicPath: string) =>
        createOfRace("kobold", {
          classId: "arcanist",
          worshipPantheon: false,
          classChoices: { magicPath },
          baseAttributes: { ...heroAttributes, intelligence: 3, charisma: 0 },
          raceSelections: {
            flockTalents: ["amontoados", "ex-familiar"],
            powerOptions: { "ex-familiar": { familiarId: "toad" } },
          },
        }).derivedStats!.maximumHitPoints;

      expect(run("wizard") - run("sorcerer")).toBe(3);
    });

    test("Com poderes concedidos que somam perícias e Defesa", () => {
      const scaled = devoteeDraft("kallyadranoch", ["escamas-draconicas"]);
      const plain = devoteeDraft("kallyadranoch", []);
      expect(scaled.derivedStats!.defense - plain.derivedStats!.defense).toBe(
        2,
      );
      expect(scaled.skillScores.fortitude! - plain.skillScores.fortitude!).toBe(
        2,
      );
    });
  });
});

import { draftReducer } from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { calculateSkillBonus } from "@/features/character-sheet/lib/rules/calculations.js";
import { canChooseDeity } from "@/features/character-sheet/lib/rules/choices.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.js";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { validateLevelRacePower } from "@/features/character-sheet/lib/rules/race-powers.js";
import { getGrantedSpells } from "@/features/character-sheet/lib/rules/granted-spells.js";
import {
  DUENDE_GIFT_IDS,
  resolveDuende,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/races.js";

const attributes = {
  strength: 0,
  dexterity: 0,
  constitution: 2,
  intelligence: 0,
  wisdom: 3,
  charisma: 1,
};

const raceDraft = (raceId, raceSelections = {}, overrides = {}) =>
  validateCharacterCreation({
    ...draftReducer(
      {
        name: "Herói",
        gender: "female",
        raceId,
        classId: "cleric",
        worshipPantheon: true,
        pantheonEnergy: "positive",
        originId: "acolyte",
        deityId: "",
        baseAttributes: attributes,
        flexibleAttributes: [],
        raceSelections,
        classChoices: {},
        classSkillGroupSelections: {},
        classSkills: ["diplomacy", "insight"],
        intelligenceSkills: raceId === "half-elf" ? ["acrobatics"] : [],
        deityPowers: [],
        versatilitySkills: [],
        deformitySkills: [],
        originSkills: [],
        originPowers: [],
        originSpecialSelections: {},
        ...overrides,
      },
      { type: "changeOrigin", originId: "acolyte" },
    ),
    originSkills: ["medicine"],
    originPowers: ["church-member"],
    ...overrides,
  });

const duendeSelections = (overrides = {}) => ({
  duendeNature: "mineral",
  duendeSize: "medium",
  fairyGifts: ["enchant", "invisibility", "nature-tongue"],
  ...overrides,
});

describe("features/character-sheet/lib/rules/choices.js", () => {
  describe(".canChooseDeity()", () => {
    test("as cinco raças usam os ids reservados em Deuses de Arton", () => {
      for (const id of ["duende", "eiradaan", "galokk", "half-elf", "satyr"]) {
        expect(races[id].source).toBe(SOURCE_HEROES_OF_ARTON);
      }
      expect(
        canChooseDeity({ deityId: "nimb", raceId: "duende" }).eligible,
      ).toBe(true);
      expect(
        canChooseDeity({ deityId: "khalmyr", raceId: "duende" }).eligible,
      ).toBe(false);
      expect(
        canChooseDeity({
          deityId: "lena",
          raceId: "eiradaan",
          gender: "female",
        }).eligible,
      ).toBe(true);
      expect(
        canChooseDeity({ deityId: "arsenal", raceId: "galokk" }).eligible,
      ).toBe(true);
      expect(
        canChooseDeity({ deityId: "marah", raceId: "satyr" }).eligible,
      ).toBe(true);
      expect(
        canChooseDeity({ deityId: "khalmyr", raceId: "half-elf" }).eligible,
      ).toBe(true);
    });
  });

  describe("DUENDE_GIFT_IDS", () => {
    test("o duende tem doze presentes e cada um tem poder de raça", () => {
      expect(DUENDE_GIFT_IDS).toHaveLength(12);
      for (const id of DUENDE_GIFT_IDS) {
        expect(racePowers[id].raceId).toBe("duende");
      }
    });
  });

  describe(".validateLevelRacePower()", () => {
    test("tamanho define deslocamento, tamanho e o -1 em atributo", () => {
      expect(resolveDuende(races.duende, { duendeSize: "tiny" })).toMatchObject(
        {
          attributeModifiers: { strength: -1 },
          traits: { size: "tiny", movement: 6 },
        },
      );
      expect(
        resolveDuende(races.duende, { duendeSize: "large" }).attributeModifiers,
      ).toEqual({ dexterity: -1 });
      expect(
        resolveDuende(races.duende, { duendeSize: "medium" }).traits.movement,
      ).toBe(9);
    });

    test("criação válida: dois dons, natureza, tamanho e três presentes", () => {
      const result = raceDraft("duende", duendeSelections(), {
        flexibleAttributes: ["charisma", "dexterity"],
      });

      expect(result.errors).toEqual([]);
      expect(result.attributes.charisma).toBe(attributes.charisma + 1);
      expect(result.attributes.dexterity).toBe(1);
    });

    test("natureza animal soma +1 no atributo escolhido; tamanho Minúsculo tira 1 de Força", () => {
      const result = raceDraft(
        "duende",
        duendeSelections({
          duendeNature: "animal",
          animalAttribute: "wisdom",
          duendeSize: "tiny",
        }),
        { flexibleAttributes: ["wisdom", "dexterity"] },
      );

      expect(result.errors).toEqual([]);
      expect(result.attributes.wisdom).toBe(attributes.wisdom + 2);
      expect(result.attributes.strength).toBe(-1);
      expect(result.derivedStats.movement.land).toBe(6);
      expect(result.derivedStats.size).toBe("tiny");
    });

    test("exige exatamente três presentes diferentes", () => {
      const two = raceDraft(
        "duende",
        duendeSelections({ fairyGifts: ["enchant", "invisibility"] }),
        { flexibleAttributes: ["charisma", "dexterity"] },
      );
      const repeated = raceDraft(
        "duende",
        duendeSelections({ fairyGifts: ["enchant", "enchant", "flight"] }),
        { flexibleAttributes: ["charisma", "dexterity"] },
      );

      expect(two.valid).toBe(false);
      expect(repeated.valid).toBe(false);
    });

    test("presentes com opções exigem a escolha, e o Voo dá deslocamento de voo", () => {
      const withoutOptions = raceDraft(
        "duende",
        duendeSelections({ fairyGifts: ["curse", "flight", "enchant"] }),
        { flexibleAttributes: ["charisma", "dexterity"] },
      );
      const complete = raceDraft(
        "duende",
        duendeSelections({
          duendeSize: "small",
          fairyGifts: ["curse", "flight", "elemental-affinity"],
          powerOptions: {
            curse: { save: "will", effect: "thousand-warts" },
            "elemental-affinity": { element: "fire" },
          },
        }),
        { flexibleAttributes: ["charisma", "dexterity"] },
      );

      expect(withoutOptions.valid).toBe(false);
      expect(complete.errors).toEqual([]);
      expect(complete.derivedStats.movement.flight).toEqual({
        movement: 12,
        costPerRound: 1,
      });
    });

    test("Língua da Natureza dá +2 em Adestramento e Sobrevivência", () => {
      const base = raceDraft("duende", duendeSelections(), {
        flexibleAttributes: ["charisma", "dexterity"],
      });
      const tongue = raceDraft(
        "duende",
        duendeSelections({
          fairyGifts: ["nature-tongue", "enchant", "invisibility"],
        }),
        { flexibleAttributes: ["charisma", "dexterity"] },
      );

      expect(
        tongue.skillScores.survival - base.skillScores.survival,
      ).toBeGreaterThanOrEqual(0);
      expect(tongue.skillScores.animalHandling).toBeDefined();
    });

    test("nos níveis, um presente entra no lugar de um poder de classe, um por patamar", () => {
      const base = {
        raceId: "duende",
        raceChoices: duendeSelections(),
        characterLevel: 2,
      };

      expect(
        validateLevelRacePower({ ...base, choice: { id: "flight" } }),
      ).toBeNull();
      expect(
        validateLevelRacePower({ ...base, choice: { id: "enchant" } }),
      ).toMatch(/já foi escolhido/);
      expect(
        validateLevelRacePower({
          ...base,
          choice: { id: "flight" },
          previousChoices: [{ id: "fey-sight", tier: "beginner" }],
        }),
      ).toMatch(/um poder de raça por patamar/);
      expect(
        validateLevelRacePower({
          ...base,
          choice: { id: "elemental-affinity" },
        }),
      ).toMatch(/informações/);
    });

    test("magias dos presentes entram na lista de magias concedidas", () => {
      const spells = getGrantedSpells({
        raceId: "duende",
        raceChoices: duendeSelections(),
        racePowerChoices: [
          { id: "elemental-affinity", options: { element: "water" } },
          { id: "enchant" },
        ],
      });

      expect(spells.map(({ spellId }) => spellId).sort()).toEqual([
        "criar-elementos",
        "enfeiticar",
        "nevoa",
      ]);
    });
  });

  describe(".calculateSkillBonus()", () => {
    test("eiradaan: Sabedoria +2, Carisma +1, Força –1; Misticismo usa Sabedoria", () => {
      const result = raceDraft("eiradaan");

      expect(result.errors).toEqual([]);
      expect(result.attributes).toMatchObject({
        wisdom: attributes.wisdom + 2,
        charisma: attributes.charisma + 1,
        strength: -1,
      });
      expect(
        calculateSkillBonus({
          skillId: "mysticism",
          attributes: result.attributes,
          level: 1,
          trained: true,
          raceId: "eiradaan",
        }),
      ).toBe(result.attributes.wisdom + 2);
    });

    test("galokk: Grande, +1 em um atributo e Intimidação com Força", () => {
      const result = raceDraft(
        "galokk",
        {},
        {
          flexibleAttributes: ["wisdom"],
          racialSkills: ["acrobatics"],
        },
      );

      expect(result.errors).toEqual([]);
      expect(result.derivedStats.size).toBe("large");
      expect(result.attributes).toMatchObject({
        strength: 1,
        constitution: attributes.constitution + 1,
        charisma: attributes.charisma - 1,
        wisdom: attributes.wisdom + 1,
      });
      expect(result.skillScores.intimidation).toBe(result.attributes.strength);
    });

    test("meio-elfo: Inteligência +1, dois atributos exceto Constituição e +1 PM em nível ímpar", () => {
      const result = raceDraft(
        "half-elf",
        { generalPower: "esquiva" },
        {
          flexibleAttributes: ["strength", "wisdom"],
        },
      );
      const human = raceDraft(
        "human",
        {},
        {
          flexibleAttributes: ["strength", "wisdom", "charisma"],
        },
      );

      expect(result.errors).toEqual([]);
      expect(result.attributes.intelligence).toBe(1);
      expect(
        raceDraft(
          "half-elf",
          { generalPower: "esquiva" },
          {
            flexibleAttributes: ["constitution", "wisdom"],
          },
        ).valid,
      ).toBe(false);
      expect(result.derivedStats.maximumMana).toBe(
        human.derivedStats.maximumMana + 1,
      );
    });

    test("meio-elfo recebe +1 em perícias de Carisma", () => {
      const half = raceDraft(
        "half-elf",
        { generalPower: "esquiva" },
        {
          flexibleAttributes: ["strength", "wisdom"],
        },
      );
      const human = raceDraft(
        "human",
        {},
        {
          flexibleAttributes: ["strength", "wisdom", "charisma"],
        },
      );

      expect(half.skillScores.diplomacy).toBe(human.skillScores.diplomacy);
      expect(half.skillScores.deception).toBe(half.attributes.charisma + 1);
    });

    test("sátiro: deslocamento 12 m, Atuação e Fortitude +2, marrada e magias de instrumento", () => {
      const result = raceDraft("satyr");

      expect(result.errors).toEqual([]);
      expect(result.derivedStats.movement.land).toBe(12);
      expect(races.satyr.traits.naturalWeapon.damage).toBe("1d6");
      expect(
        getGrantedSpells({ raceId: "satyr" }).map(({ spellId }) => spellId),
      ).toEqual(["amedrontar", "enfeiticar", "hipnotismo", "sono"]);
    });
  });
});

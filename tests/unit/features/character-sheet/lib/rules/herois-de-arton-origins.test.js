import {
  heroesOrigins,
  MUSIC_POWER_OPTIONS,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/origins.js";
import {
  origins,
  originPowers,
  originStartingEquipment,
  skills,
} from "@/features/character-sheet/lib/rules/data/index.js";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { draftReducer } from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import {
  getOriginEffects,
  getOriginWeaponBonuses,
  getRegionalOriginDefaults,
  validateOriginChoices,
} from "@/features/character-sheet/lib/rules/origin-effects.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/index.js";
import { CRAFT_OPTIONS } from "@/features/character-sheet/lib/rules/craft.js";

const humanWarrior = {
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
  deityPowers: [],
  versatilitySkills: ["acrobatics", "deception"],
  versatilityPower: "",
  deformitySkills: [],
  deformityPower: "",
};

function originDraft(originId, selections = {}) {
  const draft = draftReducer(
    { ...humanWarrior, originSpecialSelections: {} },
    { type: "changeOrigin", originId },
  );

  return draftReducer(draft, {
    type: "setRegionalOriginSelection",
    values: selections,
  });
}

describe("features/character-sheet/lib/rules/origin-effects.js", () => {
  describe("heroesOrigins", () => {
    test("entram no catálogo geral com benefício, poder de origem e itens", () => {
      for (const origin of heroesOrigins) {
        const merged = origins.find(({ id }) => id === origin.id);

        expect(merged.powers).toContain(origin.id);
        expect(originPowers[origin.id]).toMatchObject({
          source: SOURCE_HEROES_OF_ARTON,
          category: "origin",
        });
        expect(originStartingEquipment[origin.id].length).toBeGreaterThan(0);
      }
    });

    test("origens que treinam Ofício definem as especializações permitidas", () => {
      const withCraft = heroesOrigins.filter(({ skills: list }) =>
        list.includes("craft"),
      );

      expect(withCraft.length).toBeGreaterThan(10);
      expect(
        withCraft.filter(({ specializations }) => !specializations?.length),
      ).toEqual([]);
    });
  });

  describe("skills", () => {
    test("perícias e ofícios citados existem", () => {
      const craftIds = new Set(CRAFT_OPTIONS.map(({ id }) => id));

      for (const origin of heroesOrigins) {
        for (const skill of [
          ...origin.skills,
          ...Object.keys(origin.effects.skillBonuses || {}),
        ]) {
          expect(skills[skill]).toBeDefined();
        }
        for (const craft of origin.specializations || []) {
          expect(craftIds.has(craft)).toBe(true);
        }
      }
    });
  });

  describe(".getOriginEffects()", () => {
    test("efeitos numéricos de cada origem", () => {
      expect(getOriginEffects("naufrago")).toMatchObject({
        hitPoints: 5,
        additionalMana: 2,
      });
      expect(getOriginEffects("mensageiro")).toMatchObject({
        movement: 3,
        resistances: { all: 2 },
      });
      expect(getOriginEffects("insciente").resistances.magic).toBe(5);
      expect(getOriginEffects("contrabandista").loadCapacityBonus).toBe(2);
      expect(getOriginEffects("pescador").skillBonuses.initiative).toBe(2);
      expect(getOriginEffects("pedinte").skillBonuses).toMatchObject({
        deception: 2,
        stealth: 2,
      });
      expect(getOriginEffects("carcereiro").resistances.mental).toBe(2);
      expect(
        getOriginEffects("ladrao-de-tumulos").damageReductionByType.darkness,
      ).toBe(5);
      expect(
        getOriginEffects("carpinteiro-de-guilda").damageReductionByType.cut,
      ).toBe(2);
    });
  });

  describe(".getOriginWeaponBonuses()", () => {
    test("bônus de dano: martelos (Ferreiro Militar) e armas de impacto (Padeiro)", () => {
      const warhammer = weapons.find(({ id }) => id === "warhammer");
      const dagger = weapons.find(({ id }) => id === "dagger");
      const club = weapons.find(({ id }) => id === "club");
      const blacksmith = getOriginEffects("ferreiro-militar");
      const baker = getOriginEffects("padeiro");

      expect(getOriginWeaponBonuses(blacksmith, warhammer).damage).toBe(2);
      expect(getOriginWeaponBonuses(blacksmith, dagger).damage).toBe(0);
      expect(getOriginWeaponBonuses(baker, club).damage).toBe(1);
      expect(getOriginWeaponBonuses(baker, warhammer).damage).toBe(1);
      expect(getOriginWeaponBonuses(baker, dagger).damage).toBe(0);
    });
  });

  describe(".validateOriginChoices()", () => {
    test("Espião: Carisma vira atributo-chave da perícia escolhida", () => {
      expect(validateOriginChoices("espiao", {}).join(" ")).toMatch(/Carisma/);
      expect(validateOriginChoices("espiao", { skill: "fight" })).not.toEqual(
        [],
      );
      expect(validateOriginChoices("espiao", { skill: "stealth" })).toEqual([]);
      expect(
        getOriginEffects("espiao", { skill: "stealth" }).skillAttributes,
      ).toEqual({ stealth: "charisma" });
    });

    test("Menestrel escolhe um dos três poderes de Música", () => {
      expect(MUSIC_POWER_OPTIONS).toHaveLength(3);
      expect(validateOriginChoices("menestrel", {})).not.toEqual([]);
      expect(
        validateOriginChoices("menestrel", {
          musicPower: "music-healing-melody",
        }),
      ).toEqual([]);
    });
  });

  describe(".getRegionalOriginDefaults()", () => {
    test("padrões de perícias e ofício ao escolher a origem", () => {
      expect(getRegionalOriginDefaults("pescador")).toMatchObject({
        originSkills: ["craft", "survival"],
        originSpecialSelections: { craftSpecialization: "fisher" },
      });
      expect(getRegionalOriginDefaults("citadino-abastado")).toMatchObject({
        originSkills: ["nobility", "craft"],
      });
    });
  });

  describe(".validateCharacterCreation()", () => {
    test("a ficha criada com a origem valida sem erros de origem", () => {
      const result = validateCharacterCreation(originDraft("pescador"));
      const originErrors = result.errors.filter((error) =>
        /origem|Ofício/i.test(error),
      );

      expect(originErrors).toEqual([]);
    });
  });
});

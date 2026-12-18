import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.js";
import {
  getBaseClassId,
  getDevotionClassId,
} from "@/features/character-sheet/lib/rules/data/class-variants.js";
import { spellcastingRules } from "@/features/character-sheet/lib/rules/data/spellcasting.js";
import { getGrantedSpells } from "@/features/character-sheet/lib/rules/granted-spells.js";
import { SPELLCASTING_CLASS_IDS } from "@/features/character-sheet/lib/rules/constants.js";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";

const VARIANTS = {
  alchemist: "inventor",
  athlete: "fighter",
  bourgeois: "noble",
  duelist: "buccaneer",
  hermit: "druid",
  innovator: "warrior",
  "stone-axe": "barbarian",
  "martial-mage": "bard",
  necromancer: "arcanist",
  saint: "paladin",
  bowman: "hunter",
  usurper: "cleric",
  vassal: "knight",
  ventanista: "rogue",
};

const attributes = {
  strength: 1,
  dexterity: 1,
  constitution: 2,
  intelligence: 1,
  wisdom: 1,
  charisma: 1,
};

const validate = (levels, extra = {}) =>
  validateCharacterProgression({
    levels,
    attributes,
    raceId: "human",
    trainedSkills: [],
    ...extra,
  });

describe("features/character-sheet/lib/rules/data/class-variants.js", () => {
  describe(".getBaseClassId()", () => {
    test("cada variante existe como classe própria ligada à básica", () => {
      for (const [id, baseId] of Object.entries(VARIANTS)) {
        expect(classes[id]).toMatchObject({
          id,
          baseClassId: baseId,
          variant: true,
          source: SOURCE_HEROES_OF_ARTON,
        });
        expect(getBaseClassId(id, classes)).toBe(baseId);
        expect(classes[baseId].variant).toBeUndefined();
      }
      expect(Object.keys(VARIANTS)).toHaveLength(14);
    });
  });

  describe(".getClassLevelFeatures()", () => {
    test("todas as variantes têm habilidades descritas do 1º ao 20º nível", () => {
      for (const id of Object.keys(VARIANTS)) {
        for (let level = 1; level <= 20; level += 1) {
          const { features } = getClassLevelFeatures(id, level);
          expect(Array.isArray(features)).toBe(true);
        }
        expect(getClassLevelFeatures(id, 1).features.length).toBeGreaterThan(0);
      }
    });

    test("o Vassalo recebe poderes de cavaleiro só nos níveis da tabela", () => {
      const levels = [];
      for (let level = 2; level <= 20; level += 1) {
        if (getClassLevelFeatures("vassal", level).classPowerChoice) {
          levels.push(level);
        }
      }
      expect(levels).toEqual([2, 4, 6, 7, 12, 14, 16, 18]);
    });
  });

  describe("classPowers", () => {
    test("variantes usam a lista de poderes da básica, com exclusões", () => {
      const hermit = classPowers.hermit.map(({ id }) => id);
      expect(hermit).not.toContain("wild-shape");
      expect(classPowers.druid.map(({ id }) => id)).toContain("wild-shape");

      const usurper = classPowers.usurper.map(({ id }) => id);
      expect(usurper).not.toContain("magical-knowledge");

      expect(classPowers.necromancer.map(({ id }) => id)).toContain(
        "lich-ritual",
      );
      expect(classPowers.arcanist.map(({ id }) => id)).not.toContain(
        "lich-ritual",
      );
    });
  });

  describe("spellcastingRules", () => {
    test("regras de magia das variantes conjuradoras", () => {
      for (const id of [
        "necromancer",
        "martial-mage",
        "hermit",
        "usurper",
        "ventanista",
      ]) {
        expect(SPELLCASTING_CLASS_IDS).toContain(id);
        expect(spellcastingRules[id]).toBeDefined();
      }
      expect(spellcastingRules.necromancer.minimumSchoolShare).toEqual({
        school: "necromancy",
        fraction: 0.5,
      });
      expect(spellcastingRules.ventanista.fixedSchools).toEqual([
        "enchantment",
        "illusion",
      ]);
      expect(spellcastingRules.usurper.startingSpells).toBe(0);
    });
  });

  describe(".getGrantedSpells()", () => {
    test("magias simuladas de Atleta e Burguês entram nas magias concedidas", () => {
      const athlete = getGrantedSpells({ classLevels: { athlete: 2 } });
      expect(athlete.map(({ spellId }) => spellId)).toContain(
        "primor-atletico",
      );
      expect(
        getGrantedSpells({ classLevels: { athlete: 1 } }).map(
          ({ spellId }) => spellId,
        ),
      ).not.toContain("primor-atletico");

      const bourgeois = getGrantedSpells({ classLevels: { bourgeois: 4 } }).map(
        ({ spellId }) => spellId,
      );
      expect(bourgeois).toEqual(
        expect.arrayContaining(["perdicao", "enfeiticar"]),
      );
    });
  });

  describe(".getDevotionClassId()", () => {
    test("devoção: Ermitão como Druida, Santo como Paladino, Usurpador sem devoção", () => {
      expect(getDevotionClassId("hermit", classes)).toBe("druid");
      expect(getDevotionClassId("saint", classes)).toBe("paladin");
      expect(getDevotionClassId("usurper", classes)).toBeNull();
      expect(getDevotionClassId("fighter", classes)).toBe("fighter");
    });
  });

  describe("variantes", () => {
    test("Ermitão exige devoção ou culto a Arton; Usurpador a rejeita", () => {
      const hermit = validate([{ classId: "hermit" }]);
      expect(hermit.errors.join(" ")).toMatch(/devoção|Arton/);

      const hermitArton = validate([{ classId: "hermit" }], {
        worshipArton: true,
      });
      expect(hermitArton.errors.join(" ")).not.toMatch(
        /devoção a uma divindade/,
      );

      const usurper = validate([{ classId: "usurper" }], {
        worshipPantheon: true,
      });
      expect(usurper.errors.join(" ")).toMatch(/Usurpador/);
    });

    test("não combina variante com a classe básica", () => {
      const result = validate([
        { classId: "duelist" },
        { classId: "buccaneer" },
      ]);
      expect(result.errors.join(" ")).toMatch(/variante de Bucaneiro/);
    });
  });

  describe("classes", () => {
    test("escolhas de característica das variantes são obrigatórias", () => {
      expect(classes.duelist.featureChoice.options).toHaveLength(3);
      expect(classes.hermit.featureChoice.options).toHaveLength(9);
      expect(classes.vassal.featureChoice.level).toBe(9);

      const missing = validate([
        { classId: "duelist" },
        { classId: "duelist" },
      ]);
      expect(missing.errors.join(" ")).toMatch(/Escola de Duelo/);

      const chosen = validate([
        { classId: "duelist" },
        { classId: "duelist", featureChoices: { duelSchool: "classic" } },
      ]);
      expect(chosen.errors.join(" ")).not.toMatch(/Escola de Duelo/);
    });
  });
});

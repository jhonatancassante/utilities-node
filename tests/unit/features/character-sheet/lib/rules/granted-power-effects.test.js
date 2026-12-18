import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { grantedPowerEffects } from "@/features/character-sheet/lib/rules/data/granted-power-effects.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import {
  combineOriginEffects,
  getGrantedPowerEffects,
  getOriginEffects,
  getOriginWeaponBonuses,
} from "@/features/character-sheet/lib/rules/origin-effects.js";
import { collectProficiencies } from "@/features/character-sheet/lib/rules/proficiency.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { draftReducer } from "@/features/character-sheet/lib/rules/creation-draft.js";

const draftFor = (deityId, deityPowers) =>
  validateCharacterCreation({
    ...draftReducer(
      {
        name: "Devoto",
        gender: "female",
        raceId: "human",
        classId: "cleric",
        originId: "acolyte",
        deityId,
        worshipGood: false,
        baseAttributes: {
          strength: 0,
          dexterity: 0,
          constitution: 2,
          intelligence: 0,
          wisdom: 3,
          charisma: 1,
        },
        flexibleAttributes: ["wisdom", "constitution", "charisma"],
        raceSelections: {},
        classChoices: {},
        classSkillGroupSelections: {},
        classSkills: ["diplomacy", "insight"],
        intelligenceSkills: [],
        deityPowers,
        versatilitySkills: ["acrobatics", "deception"],
        versatilityPower: "",
        deformitySkills: [],
        deformityPower: "",
        originSpecialSelections: {},
      },
      { type: "changeOrigin", originId: "acolyte" },
    ),
    originSkills: ["medicine"],
    originPowers: ["church-member"],
  });

describe("features/character-sheet/lib/rules/data/granted-power-effects.js", () => {
  describe(".getGrantedPowerEffects()", () => {
    test("todo efeito pertence a um poder concedido existente", () => {
      for (const id of Object.keys(grantedPowerEffects)) {
        expect(grantedPowers[id]).toBeDefined();
      }
    });

    test("soma bônus de perícia, defesa e PM por nível ímpar", () => {
      const effects = getGrantedPowerEffects(
        ["astucia-da-serpente", "escamas-draconicas", "bencao-do-mana"],
        { level: 5, attributes: {} },
      );

      expect(effects.skillBonuses).toEqual({
        deception: 2,
        stealth: 2,
        insight: 2,
        fortitude: 2,
      });
      expect(effects.defenseBonus).toBe(2);
      expect(effects.additionalMana).toBe(3);
    });

    test("Dom da Furtividade soma a Sabedoria e troca de atributo só se melhorar", () => {
      const effects = getGrantedPowerEffects(
        ["dom-da-furtividade", "jurista-divino", "navegador-sagrado"],
        {
          level: 1,
          attributes: { wisdom: 3, intelligence: 1, dexterity: 4 },
        },
      );

      expect(effects.skillBonuses.stealth).toBe(3);
      expect(effects.skillAttributes).toEqual({ nobility: "wisdom" });
    });

    test("Armas da Destruição e Armas da Ambição só valem com proficiência", () => {
      const effects = combineOriginEffects(
        getOriginEffects(null),
        getGrantedPowerEffects(["armas-da-destruicao", "armas-da-ambicao"]),
      );
      const sword = { id: "longsword", proficiency: "martial", group: "melee" };

      expect(
        getOriginWeaponBonuses(effects, sword, {
          alreadyProficient: collectProficiencies({
            base: ["martial-weapons"],
          }),
        }),
      ).toMatchObject({ damage: 1, attack: 1, threat: 1 });
      expect(
        getOriginWeaponBonuses(effects, sword, {
          alreadyProficient: collectProficiencies({ base: [] }),
        }),
      ).toMatchObject({ damage: 0, attack: 0, threat: 0 });
    });

    test("o motor aplica o poder na criação (perícias e PM)", () => {
      const withPowers = draftFor("sszzaas", [
        "astucia-da-serpente",
        "sangue-ofidico",
      ]);
      const without = draftFor("sszzaas", []);

      expect(deities.sszzaas.grantedPowers).toContain("astucia-da-serpente");
      expect(
        withPowers.skillScores.deception - without.skillScores.deception,
      ).toBe(2);
      expect(withPowers.skillScores.stealth - without.skillScores.stealth).toBe(
        2,
      );
      expect(withPowers.skillScores.insight - without.skillScores.insight).toBe(
        2,
      );
    });

    test("Escamas Dracônicas somam +2 em Defesa e Fortitude", () => {
      const withPower = draftFor("kallyadranoch", ["escamas-draconicas"]);
      const without = draftFor("kallyadranoch", []);

      expect(
        withPower.derivedStats.defense - without.derivedStats.defense,
      ).toBe(2);
      expect(
        withPower.skillScores.fortitude - without.skillScores.fortitude,
      ).toBe(2);
    });
  });

  describe("deities", () => {
    test("as listas de devotos já aceitam raças e classe de Heróis de Arton", () => {
      expect(deities.wynna.allowedRaces).toEqual(
        expect.arrayContaining(["duende", "eiradaan", "satyr"]),
      );
      expect(deities.thyatis.allowedRaces).toContain("eiradaan");
      expect(deities.oceano.allowedClasses).toContain("trainer");
      expect(deities.aharadak.allowedRaces).toBe("any");
      expect(deities.khalmyr.allowedRaces).not.toContain("duende");
    });
  });
});

import { ATTRIBUTE_IDS } from "@/features/character-sheet/lib/rules/constants.ts";
import { CRAFT_OPTIONS } from "@/features/character-sheet/lib/rules/craft.ts";
import {
  classPowers,
  generalPowers,
  originPowers,
  originStartingEquipment,
  racePowers,
  skills,
  spells,
  tormentaPowers,
  weapons,
} from "@/features/character-sheet/lib/rules/data/index.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { specialOrigins } from "@/features/character-sheet/lib/rules/data/special-origins.ts";

describe("features/character-sheet/lib/rules/data/origins.ts", () => {
  describe("origins", () => {
    test("Toda origem tem equipamento inicial e vice-versa", () => {
      expect(Object.keys(originStartingEquipment).sort()).toEqual(
        origins.map(({ id }) => id).sort(),
      );
    });

    test("Todo poder de origem é concedido por alguma origem", () => {
      for (const powerId of Object.keys(originPowers)) {
        expect(origins.some((origin) => origin.powers.includes(powerId))).toBe(
          true,
        );
      }
    });

    test("Benefícios das origens especiais não colidem com outros poderes", () => {
      const others = new Set([
        ...Object.keys(generalPowers),
        ...Object.keys(tormentaPowers),
        ...Object.keys(racePowers),
        ...Object.values(classPowers)
          .flat()
          .map(({ id }) => id),
      ]);

      expect(specialOrigins.filter(({ id }) => others.has(id))).toEqual([]);
    });

    test("Efeitos das origens especiais citam ids existentes", () => {
      const known: Record<string, Set<string>> = {
        skill: new Set(Object.keys(skills)),
        attribute: new Set(ATTRIBUTE_IDS),
        power: new Set(Object.keys(generalPowers)),
        weapon: new Set(weapons.map(({ id }) => id)),
        craft: new Set(CRAFT_OPTIONS.map(({ id }) => id)),
        spell: new Set(spells.map(({ id }) => id)),
      };
      const keys = (value: object | undefined) => Object.keys(value || {});
      const broken = specialOrigins.flatMap(
        ({ id, effects, specializations = [], grantedSpells = [] }) =>
          Object.entries({
            skill: [
              ...keys(effects.skillBonuses),
              ...keys(effects.trainedSkillBonuses),
              ...keys(effects.skillAttributes),
              ...(effects.untrainedSkills || []),
            ],
            attribute: [
              ...keys(effects.attributeBonus),
              ...Object.values(effects.skillAttributes || {}),
            ],
            power: effects.grantedPowers || [],
            weapon: [
              ...(effects.weaponProficiencies || []),
              ...(effects.weaponDamageBonuses || []).flatMap(
                ({ weapons: list = [] }) => list,
              ),
              ...(effects.weaponConditionals || []).map(({ weapon }) => weapon),
            ],
            craft: specializations,
            spell: grantedSpells,
          }).flatMap(([kind, ids]) =>
            ids
              .filter((entry) => !known[kind]!.has(entry))
              .map((entry) => `${id}: ${kind} ${entry}`),
          ),
      );
      expect(broken).toEqual([]);
    });

    test("Origens especiais que treinam Ofício definem a especialização", () => {
      const incomplete = specialOrigins.filter(
        ({ skills: list, specializations }) =>
          list.includes("craft") && !specializations?.length,
      );
      expect(incomplete.map(({ id }) => id)).toEqual([]);
    });
  });
});

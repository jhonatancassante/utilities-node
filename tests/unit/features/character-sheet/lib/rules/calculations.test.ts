import {
  calculateDefenseAttributeBonus,
  calculateMovement,
  calculateSkillBonus,
} from "@/features/character-sheet/lib/rules/calculations.ts";
import type { ClassLevels } from "@/features/character-sheet/lib/rules/progression.ts";
import type { AttributeModifiers } from "@/features/character-sheet/lib/rules/data/attributes.ts";

const ZERO = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};

describe("features/character-sheet/lib/rules/calculations.ts", () => {
  describe(".calculateMovement()", () => {
    test("Usa 9 m de deslocamento base e acrescenta o deslocamento adicional", () => {
      expect(calculateMovement()).toEqual({ land: 9 });
      expect(
        calculateMovement({ raceId: "human", additionalMovement: 3 }),
      ).toEqual({ land: 12 });
    });

    test("Aplica os deslocamentos raciais", () => {
      expect(calculateMovement({ raceId: "elf" })).toEqual({ land: 12 });
      expect(calculateMovement({ raceId: "goblin" })).toEqual({
        land: 9,
        climbing: 9,
      });
      expect(calculateMovement({ raceId: "merfolk" })).toEqual({
        land: 9,
        swimming: 12,
      });
      expect(calculateMovement({ raceId: "sylph" })).toEqual({
        land: 9,
        flight: { movement: 12, costPerRound: 1 },
      });
      expect(calculateMovement({ raceId: "harpy" })).toEqual({
        land: 12,
        flight: { movement: 12, costPerRound: 1 },
      });
    });

    test("Zera ou reduz o deslocamento com armadura pesada e sobrecarga", () => {
      expect(
        calculateMovement({
          raceId: "hynne",
          wearingHeavyArmor: true,
          overloaded: true,
        }),
      ).toEqual({ land: 0 });
      expect(
        calculateMovement({
          raceId: "dwarf",
          wearingHeavyArmor: true,
          overloaded: true,
        }),
      ).toEqual({ land: 6 });
      expect(
        calculateMovement({
          raceId: "human",
          wearingHeavyArmor: true,
          overloaded: true,
          fanatic: true,
        }),
      ).toEqual({ land: 6 });
    });
  });

  describe(".calculateDefenseAttributeBonus()", () => {
    const bonusOf = (
      attributes: AttributeModifiers,
      classLevels: ClassLevels,
      options?: Parameters<typeof calculateDefenseAttributeBonus>[0],
    ) =>
      calculateDefenseAttributeBonus({ attributes, classLevels, ...options });

    test("Nobre usa o maior entre Destreza e Carisma", () => {
      expect(bonusOf({ dexterity: 1, charisma: 4 }, { noble: 1 })).toBe(4);
      expect(bonusOf({ dexterity: 4, charisma: 1 }, { noble: 1 })).toBe(4);
    });

    test("Nobre e Bucaneiro, sem somar o Carisma duas vezes", () => {
      const levels = { noble: 1, buccaneer: 3 };

      expect(bonusOf({ dexterity: 1, charisma: 3 }, levels)).toBe(4);
      expect(bonusOf({ dexterity: 0, charisma: 5 }, levels)).toBe(5);
    });

    test("Nobre com armadura pesada segue a regra comum", () => {
      const heavy = { wearingHeavyArmor: true };
      const attributes = { dexterity: 3, charisma: 4 };

      expect(bonusOf(attributes, { noble: 1 }, heavy)).toBe(0);
      expect(
        bonusOf(
          attributes,
          { noble: 1 },
          {
            ...heavy,
            maxDexterityInHeavyArmor: 2,
          },
        ),
      ).toBe(2);
    });
  });

  describe(".calculateSkillBonus()", () => {
    const withoutProficiency = {
      attributes: { strength: 2, dexterity: 2, intelligence: 2 },
      level: 1,
      trained: true,
      raceId: "human",
    };

    test("Calcula bônus de perícia com metade do nível e treinamento", () => {
      expect(
        calculateSkillBonus({
          skillId: "stealth",
          attributes: { dexterity: 3 },
          level: 8,
          trained: true,
        }),
      ).toBe(11);
    });

    test("Altera o bônus de treinamento nos níveis 7 e 15", () => {
      const common = {
        skillId: "fight",
        attributes: { strength: 2 },
        trained: true,
      };

      expect(calculateSkillBonus({ ...common, level: 6 })).toBe(7);
      expect(calculateSkillBonus({ ...common, level: 7 })).toBe(9);
      expect(calculateSkillBonus({ ...common, level: 15 })).toBe(15);
    });

    test("Aplica penalidade de armadura apenas às perícias afetadas", () => {
      const common = {
        attributes: { dexterity: 2, wisdom: 2 },
        level: 1,
        trained: true,
        armorPenalty: -3,
      };

      expect(calculateSkillBonus({ ...common, skillId: "acrobatics" })).toBe(1);
      expect(calculateSkillBonus({ ...common, skillId: "stealth" })).toBe(1);
      expect(calculateSkillBonus({ ...common, skillId: "perception" })).toBe(4);
      expect(calculateSkillBonus({ ...common, skillId: "athletics" })).toBe(2);
      expect(
        calculateSkillBonus({
          ...common,
          skillId: "athletics",
          useId: "swimming",
        }),
      ).toBe(-1);
    });

    test("Exige treinamento apenas nos usos específicos que o livro determina", () => {
      expect(() =>
        calculateSkillBonus({
          skillId: "acrobatics",
          useId: "soften-fall",
          attributes: { dexterity: 0 },
          level: 1,
        }),
      ).toThrow("Este uso da perícia exige treinamento.");

      expect(() =>
        calculateSkillBonus({
          skillId: "medicine",
          useId: "first-aid",
          attributes: { wisdom: 0 },
          level: 1,
        }),
      ).not.toThrow();

      expect(() =>
        calculateSkillBonus({
          skillId: "survival",
          useId: "tracking",
          attributes: { wisdom: 0 },
          level: 1,
        }),
      ).toThrow("Este uso da perícia exige treinamento.");
    });

    test("Aplica os modificadores de tamanho à Furtividade", () => {
      expect(
        calculateSkillBonus({
          skillId: "stealth",
          attributes: { dexterity: 0 },
          level: 1,
          raceId: "sylph",
        }),
      ).toBe(5);
      expect(
        calculateSkillBonus({
          skillId: "stealth",
          attributes: { dexterity: 0 },
          level: 1,
          raceId: "goblin",
        }),
      ).toBe(2);
    });

    test("Usa Destreza em Atletismo para hynne e com o poder Acrobático", () => {
      const attributes = { strength: -1, dexterity: 3 };

      expect(
        calculateSkillBonus({
          skillId: "athletics",
          attributes,
          level: 1,
          raceId: "hynne",
        }),
      ).toBe(3);

      expect(
        calculateSkillBonus({
          skillId: "athletics",
          attributes,
          level: 1,
          skillAttributeOverrides: { athletics: "dexterity" },
        }),
      ).toBe(3);
    });

    test("Aplica bônus raciais situacionais e de linhagem às perícias", () => {
      expect(
        calculateSkillBonus({
          skillId: "mysticism",
          attributes: { intelligence: 2 },
          level: 1,
          trained: true,
          raceId: "elf",
        }),
      ).toBe(6);

      expect(
        calculateSkillBonus({
          skillId: "perception",
          attributes: { wisdom: 1 },
          level: 1,
          raceId: "dwarf",
          environment: "underground",
        }),
      ).toBe(3);

      expect(
        calculateSkillBonus({
          skillId: "diplomacy",
          attributes: { charisma: 1 },
          level: 1,
          raceId: "suraggel",
          raceChoices: { lineage: "aggelus" },
        }),
      ).toBe(3);

      expect(
        calculateSkillBonus({
          skillId: "acrobatics",
          attributes: { dexterity: 2 },
          level: 1,
          raceId: "golem",
        }),
      ).toBe(0);
    });

    test("Aplica o bônus de Furtividade do trog sem armadura ou roupa pesada", () => {
      const common = {
        skillId: "stealth",
        attributes: { dexterity: 1 },
        level: 1,
        raceId: "trog",
      };

      expect(calculateSkillBonus(common)).toBe(6);
      expect(calculateSkillBonus({ ...common, wearingArmor: true })).toBe(1);
      expect(calculateSkillBonus({ ...common, heavyClothing: true })).toBe(1);
    });

    test("Armadura sem proficiência penaliza Força e Destreza, mas não Inteligência", () => {
      for (const skillId of ["fight", "aim", "reflexes", "initiative"]) {
        expect(
          calculateSkillBonus({
            ...withoutProficiency,
            skillId,
            nonProficiencyPenalty: -3,
          }),
        ).toBe(calculateSkillBonus({ ...withoutProficiency, skillId }) - 3);
      }

      expect(
        calculateSkillBonus({
          ...withoutProficiency,
          skillId: "knowledge",
          nonProficiencyPenalty: -3,
        }),
      ).toBe(
        calculateSkillBonus({ ...withoutProficiency, skillId: "knowledge" }),
      );
    });

    test("Perícias que já sofrem a penalidade de armadura não a recebem duas vezes", () => {
      expect(
        calculateSkillBonus({
          ...withoutProficiency,
          skillId: "acrobatics",
          armorPenalty: -3,
          nonProficiencyPenalty: -3,
        }),
      ).toBe(
        calculateSkillBonus({ ...withoutProficiency, skillId: "acrobatics" }) -
          3,
      );
    });

    test("Eiradaan usa Sabedoria em Misticismo", () => {
      const bonus = (raceId: string) =>
        calculateSkillBonus({
          skillId: "mysticism",
          attributes: { ...ZERO, wisdom: 3 },
          level: 1,
          trained: true,
          raceId,
        });

      expect(bonus("eiradaan")).toBe(5);
      expect(bonus("dwarf")).toBe(2);
    });
  });
});

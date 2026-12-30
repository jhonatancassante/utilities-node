import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import {
  collectOwnedRacePowers,
  describeFamiliarEffect,
  getArmorWornItemAdjustment,
  getRacePowerEffects,
  getRacePowerTier,
  getSpellcastingKeyAttribute,
  validateLevelRacePower,
  validateRacePowerOptions,
} from "@/features/character-sheet/lib/rules/race-powers.ts";
import type { DraftEquipment } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type { OwnedPower } from "@/features/character-sheet/lib/rules/progression.ts";

describe("features/character-sheet/lib/rules/race-powers.ts", () => {
  describe(".getRacePowerTier()", () => {
    test("Com os níveis nos limites de cada patamar", () => {
      expect([1, 4, 5, 10, 11, 16, 17, 20].map(getRacePowerTier)).toEqual([
        "beginner",
        "beginner",
        "veteran",
        "veteran",
        "champion",
        "champion",
        "legend",
        "legend",
      ]);
    });
  });

  describe(".validateRacePowerOptions()", () => {
    const borrow = (
      powerRef: string,
      context?: Parameters<typeof validateRacePowerOptions>[2],
    ) =>
      validateRacePowerOptions(racePowers.diferentao!, { powerRef }, context);

    test("Com perícia ausente, inexistente e válida", () => {
      const power = racePowers["path-of-perfection"]!;

      expect(validateRacePowerOptions(power, {})).toMatch(/Complete/);
      expect(
        validateRacePowerOptions(power, { skillId: "inexistente" }),
      ).toMatch(/perícia válida/);
      expect(
        validateRacePowerOptions(power, { skillId: "athletics" }),
      ).toBeNull();
    });

    test("Diferentão com poder inexistente ou da própria classe", () => {
      const powerRef = "barbarian:frightening-shout";

      expect(borrow("x:y")).toMatch(/poder de classe válido/);
      expect(borrow(powerRef, { classIds: ["barbarian"] })).toMatch(
        /outra classe/,
      );
      expect(borrow(powerRef, { classIds: ["warrior"] })).toBeNull();
    });

    test("Diferentão com poder que pede escolhas ou concede atributo", () => {
      for (const powerRef of [
        "arcanist:familiar",
        "arcanist:attribute-increase",
      ]) {
        expect(borrow(powerRef, { classIds: ["warrior"] })).toMatch(
          /escolhas extras/,
        );
      }
    });

    test("Diferentão usa o nível de personagem –4 como nível na classe", () => {
      const check = (
        powerRef: string,
        characterLevel: number,
        trainedSkills: string[] = [],
      ) =>
        borrow(powerRef, {
          classIds: ["warrior"],
          characterLevel,
          character: {
            attributes: {},
            trainedSkills,
            classLevels: { warrior: characterLevel },
          },
        });

      expect(check("barbarian:frightening-shout", 1)).toMatch(/Pré-requisitos/);
      expect(
        check("barbarian:frightening-shout", 1, ["intimidation"]),
      ).toBeNull();
      // Crítico Brutal exige nível 6 na classe: só a partir do nível 10 de personagem.
      expect(check("barbarian:brutal-critical", 9)).toMatch(/Pré-requisitos/);
      expect(check("barbarian:brutal-critical", 10)).toBeNull();
    });
  });

  describe(".validateLevelRacePower()", () => {
    const mashin = {
      raceId: "mashin",
      raceChoices: {
        energySource: "steam",
        mechanicalWonder: "integrated-weapon",
      },
      characterLevel: 2,
    };

    test("Com raça sem poderes ou poder de outra raça", () => {
      expect(
        validateLevelRacePower({
          raceId: "human",
          choice: { id: "energy-cannon" },
          characterLevel: 5,
        }),
      ).toMatch(/não tem poderes/);
      expect(
        validateLevelRacePower({ ...mashin, choice: { id: "flight" } }),
      ).toMatch(/não pertence à raça/);
    });

    test("Com poder que já foi escolhido na criação", () => {
      expect(
        validateLevelRacePower({
          ...mashin,
          choice: { id: "integrated-weapon" },
        }),
      ).toMatch(/já foi escolhido/);
    });

    test("Com outro poder no mesmo patamar e no patamar anterior", () => {
      const validate = (characterLevel: number) =>
        validateLevelRacePower({
          ...mashin,
          characterLevel,
          choice: { id: "improved-legs" },
          previousChoices: [{ id: "mana-dynamo", tier: "beginner" }],
        });

      expect(validate(4)).toMatch(/um poder de raça por patamar/);
      expect(validate(5)).toBeNull();
    });

    test("Com pré-requisito vindo da criação e sem ele", () => {
      const choice = { id: "energy-cannon" };

      expect(validateLevelRacePower({ ...mashin, choice })).toBeNull();
      expect(
        validateLevelRacePower({
          ...mashin,
          raceChoices: { energySource: "steam" },
          choice,
        }),
      ).toMatch(/Pré-requisitos/);
    });

    test("Com presente do duende sem as informações extras", () => {
      expect(
        validateLevelRacePower({
          raceId: "duende",
          raceChoices: {
            fairyGifts: ["enchant", "invisibility", "nature-tongue"],
          },
          choice: { id: "elemental-affinity" },
          characterLevel: 2,
        }),
      ).toMatch(/informações/);
    });
  });

  describe(".getRacePowerEffects()", () => {
    test("Com vários poderes, soma Defesa, PM, voo, perícia e carga", () => {
      const effects = getRacePowerEffects([
        { id: "elemental-scales" },
        { id: "draconic-wings" },
        { id: "ex-familiar" },
        { id: "organizadinhos" },
        { id: "path-of-perfection", options: { skillId: "athletics" } },
      ]);

      expect(effects.defenseBonus).toBe(2);
      expect(effects.flight).toBeTruthy();
      expect(effects.additionalMana).toBe(2);
      expect(effects.loadAttribute).toBe("dexterity");
      expect(effects.extraWornItem).toBe(1);
      expect(effects.skillBonuses).toEqual({ athletics: 2 });
    });

    test("Com Língua da Natureza e Caminho da Perfeição, acumula na perícia", () => {
      expect(
        getRacePowerEffects([
          { id: "nature-tongue" },
          { id: "path-of-perfection", options: { skillId: "survival" } },
        ]).skillBonuses,
      ).toEqual({ animalHandling: 2, survival: 4 });
    });

    test("Com Ex-Familiar, aplica só o benefício numérico do familiar", () => {
      const effects = (familiarId: string) =>
        getRacePowerEffects([{ id: "ex-familiar", options: { familiarId } }]);

      expect(effects("cat").skillBonuses).toEqual({ stealth: 2 });
      expect(effects("toad").hitPointsFromKeyAttribute).toBe(true);
      expect(effects("rat").fortitudeUsesKeyAttribute).toBe(true);
      // O +2 PM vale para qualquer familiar.
      expect(effects("owl")).toMatchObject({
        additionalMana: 2,
        skillBonuses: {},
        hitPointsFromKeyAttribute: false,
        fortitudeUsesKeyAttribute: false,
      });
    });

    test("Com Diferentão, devolve o poder emprestado da outra classe", () => {
      const borrowed = (powerRef: string) =>
        getRacePowerEffects([{ id: "diferentao", options: { powerRef } }])
          .borrowedClassPowers;

      expect(borrowed("barbarian:frightening-shout")).toMatchObject([
        { classId: "barbarian", powerId: "frightening-shout" },
      ]);
      expect(borrowed("x:y")).toEqual([]);
    });
  });

  describe(".collectOwnedRacePowers()", () => {
    test("Reúne os poderes da criação e dos níveis com suas opções", () => {
      expect(
        collectOwnedRacePowers(
          "kobold",
          {
            flockTalents: ["amontoados", "ex-familiar"],
            powerOptions: { "ex-familiar": { familiarId: "cat" } },
          },
          [{ id: "organizadinhos", tier: "beginner" } as OwnedPower],
        ),
      ).toEqual([
        { id: "amontoados", options: {} },
        { id: "ex-familiar", options: { familiarId: "cat" } },
        { id: "organizadinhos", options: {} },
      ]);
      expect(collectOwnedRacePowers("human")).toEqual([]);
    });
  });

  describe(".getArmorWornItemAdjustment()", () => {
    test("Só o golem de bronze conta a armadura como item vestido", () => {
      const equipment = { armorId: "brunea" };
      const adjust = (
        chassis: string | undefined,
        items: Partial<DraftEquipment>,
      ) => getArmorWornItemAdjustment("golem", { chassis }, items);

      expect(adjust("bronze", equipment)).toBe(-1);
      expect(adjust("bronze", {})).toBe(0);
      expect(adjust("ferro", equipment)).toBe(0);
      expect(adjust(undefined, equipment)).toBe(0);
    });
  });

  describe(".getSpellcastingKeyAttribute()", () => {
    test("Com classe conjuradora, caminho do arcanista e sem conjuração", () => {
      expect(getSpellcastingKeyAttribute({ warrior: 2, cleric: 1 })).toBe(
        "wisdom",
      );
      expect(
        getSpellcastingKeyAttribute(
          { arcanist: 1 },
          { arcanist: { magicPath: "wizard" } },
        ),
      ).toBe("intelligence");
      expect(getSpellcastingKeyAttribute({ warrior: 2 })).toBe("charisma");
    });
  });

  describe(".describeFamiliarEffect()", () => {
    test("Com familiar aplicado na ficha, só descritivo e inexistente", () => {
      expect(describeFamiliarEffect("cat")).toMatch(
        /\+2 em Furtividade \(aplicado na ficha\)/,
      );
      expect(describeFamiliarEffect("owl")).toMatch(
        /benefício conforme o familiar básico/,
      );
      expect(describeFamiliarEffect("dragon")).toBe("");
    });
  });
});

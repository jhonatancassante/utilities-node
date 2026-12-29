import type { ClassChoices } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type { RaceSelections } from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  calculateMulticlassStats,
  getCharacterLevel,
  getCharacterClassProgression,
  getPaladinVirtueManaBonus,
  getSkillLevelBonus,
  getSkillTrainingBonus,
} from "@/features/character-sheet/lib/rules/progression.ts";

type StatsInput = Parameters<typeof calculateMulticlassStats>[0];
type SingleClassInput = Omit<StatsInput, "classLevels" | "classChoices"> & {
  classId: string;
  level?: number;
  classChoices?: ClassChoices;
};

const ZERO = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};

describe("features/character-sheet/lib/rules/progression.ts", () => {
  describe(".getCharacterLevel()", () => {
    test("Determina o nível a partir da experiência acumulada", () => {
      expect(getCharacterLevel(0)).toBe(1);
      expect(getCharacterLevel(999)).toBe(1);
      expect(getCharacterLevel(1000)).toBe(2);
      expect(getCharacterLevel(190000)).toBe(20);
    });

    test("Com experiência negativa ou fracionada", () => {
      for (const experience of [-1, 1.5]) {
        expect(() => getCharacterLevel(experience)).toThrow(
          "A experiência deve ser um número inteiro não negativo.",
        );
      }
    });
  });

  describe(".getSkillTrainingBonus()", () => {
    test("Muda no 7º e no 15º nível e recusa nível fora da faixa", () => {
      expect([1, 6, 7, 14, 15, 20].map(getSkillTrainingBonus)).toEqual([
        2, 2, 4, 4, 6, 6,
      ]);
      expect(() => getSkillTrainingBonus(21)).toThrow(
        "O nível do personagem deve estar entre 1 e 20.",
      );
    });
  });

  describe(".getSkillLevelBonus()", () => {
    test("É metade do nível, arredondada para baixo", () => {
      expect([1, 7, 20].map(getSkillLevelBonus)).toEqual([0, 3, 10]);
    });
  });

  describe(".getPaladinVirtueManaBonus()", () => {
    test("Sem virtudes, com algumas e acima do máximo de cinco", () => {
      expect(
        [undefined, -1, 0, 2, 5, 6].map(getPaladinVirtueManaBonus),
      ).toEqual([0, 0, 0, 3, 15, 15]);
    });
  });

  describe(".calculateMulticlassStats()", () => {
    const statsOf = ({
      classId,
      level = 1,
      classChoices,
      ...options
    }: SingleClassInput) =>
      calculateMulticlassStats({
        classLevels: { [classId]: level },
        classChoices: { [classId]: classChoices },
        ...options,
      });

    test("Calcula PV, PM e Defesa de um arcanista de 1º nível", () => {
      expect(
        statsOf({
          attributes: { constitution: 2, dexterity: 3 },
          classId: "arcanist",
          classChoices: { magicPath: "wizard" },
        }),
      ).toEqual({
        characterLevel: 1,
        classLevels: { arcanist: 1 },
        maximumHitPoints: 10,
        maximumMana: 6,
        size: "medium",
        movement: { land: 9 },
        defense: 13,
        savingThrowBonuses: { fortitude: 0, reflexes: 0, will: 0 },
        situationalAbilities: {
          avoidsBeingUnawareOfUnperceivedEnemies: false,
          rerollsConcealmentFailure: false,
        },
        skillTrainingBonus: 2,
        halfLevel: 0,
      });
    });

    test("Nobre pode usar Carisma no lugar de Destreza na Defesa", () => {
      expect(
        statsOf({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "noble",
        }).defense,
      ).toBe(14);
    });

    test("Bucaneiro usa Carisma na Defesa com Insolência", () => {
      expect(
        statsOf({
          attributes: { dexterity: 2, charisma: 3 },
          classId: "buccaneer",
        }).defense,
      ).toBe(13);
    });

    test("Insolência acompanha o nível do bucaneiro", () => {
      expect(
        statsOf({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "buccaneer",
          level: 3,
        }).defense,
      ).toBe(16);
    });

    test("Nobre com armadura pesada soma só a armadura", () => {
      expect(
        statsOf({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "noble",
          armorDefense: 8,
          wearingHeavyArmor: true,
        }).defense,
      ).toBe(18);
    });

    test("Armadura pesada anula a Insolência", () => {
      expect(
        statsOf({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "buccaneer",
          level: 3,
          wearingHeavyArmor: true,
        }).defense,
      ).toBe(10);
    });

    test("Imobilizado anula a Insolência", () => {
      expect(
        statsOf({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "buccaneer",
          level: 3,
          immobile: true,
        }).defense,
      ).toBe(12);
    });

    test("Aplica os efeitos derivados de Vitalidade, Vontade de Ferro e Esquiva", () => {
      const result = statsOf({
        attributes: { constitution: 1, dexterity: 1, wisdom: 1 },
        classId: "warrior",
        level: 4,
        generalPowerIds: ["vitalidade", "vontade-de-ferro", "esquiva"],
      });

      expect(result.maximumHitPoints).toBe(43);
      expect(result.maximumMana).toBe(14);
      expect(result.defense).toBe(13);
      expect(result.savingThrowBonuses).toEqual({
        fortitude: 2,
        reflexes: 2,
        will: 2,
      });
    });

    test("Registra os efeitos situacionais de Sentidos Aguçados", () => {
      const result = statsOf({
        attributes: {},
        classId: "warrior",
        generalPowerIds: ["sentidos-agucados"],
      });

      expect(result.situationalAbilities).toEqual({
        avoidsBeingUnawareOfUnperceivedEnemies: true,
        rerollsConcealmentFailure: true,
      });
    });

    test("Calcula PV por nível respeitando o mínimo de 1 PV por nível ganho", () => {
      const result = statsOf({
        attributes: { constitution: -5, dexterity: 0 },
        classId: "arcanist",
        classChoices: { magicPath: "wizard" },
        level: 3,
      });

      expect(result.maximumHitPoints).toBe(5);
    });

    test("Soma o atributo-chave aos PM das classes conjuradoras", () => {
      const attributes = { charisma: 3, wisdom: 2 };

      expect(statsOf({ attributes, classId: "bard" }).maximumMana).toBe(7);
      expect(statsOf({ attributes, classId: "cleric" }).maximumMana).toBe(7);
      expect(statsOf({ attributes, classId: "druid" }).maximumMana).toBe(6);
    });

    test("Aplica o Carisma de Abençoado uma única vez aos PM do paladino", () => {
      const attributes = { charisma: 3 };

      expect(statsOf({ attributes, classId: "paladin" }).maximumMana).toBe(6);
      expect(
        statsOf({ attributes, classId: "paladin", level: 3 }).maximumMana,
      ).toBe(12);
    });

    test("Exige a escolha do atributo-chave do arcanista", () => {
      expect(() => statsOf({ attributes: {}, classId: "arcanist" })).toThrow(
        "Escolha um atributo-chave válido para a classe Arcanista.",
      );
    });

    test("Com uma classe acima do 20º nível", () => {
      expect(() =>
        statsOf({
          attributes: {},
          classId: "arcanist",
          level: 21,
        }),
      ).toThrow("O nível de cada classe deve estar entre 0 e 20.");
    });

    test("Aplica bônus raciais de PV, PM e Defesa", () => {
      const dwarf = statsOf({
        attributes: { constitution: 2, dexterity: 0 },
        classId: "barbarian",
        raceId: "dwarf",
        level: 2,
      });

      expect(dwarf.maximumHitPoints).toBe(38);

      const elf = statsOf({
        attributes: { constitution: 0, dexterity: 0, intelligence: 2 },
        classId: "arcanist",
        raceId: "elf",
        classChoices: { magicPath: "wizard" },
        level: 3,
      });

      expect(elf.maximumMana).toBe(23);

      const golem = statsOf({
        attributes: { constitution: 0, dexterity: 1 },
        classId: "warrior",
        raceId: "golem",
      });

      expect(golem.defense).toBe(13);
    });

    test("Orc soma a Força aos pontos de vida", () => {
      const hitPoints = (raceId: string, strength: number) =>
        statsOf({
          attributes: { ...ZERO, strength, constitution: 1 },
          classId: "warrior",
          raceId,
        }).maximumHitPoints;

      expect(hitPoints("orc", 3) - hitPoints("orc", 0)).toBe(3);
      expect(hitPoints("minotaur", 3) - hitPoints("minotaur", 0)).toBe(0);
    });

    test("Com raça de tamanho e deslocamento próprios", () => {
      const derived = (raceId: string) =>
        statsOf({ attributes: ZERO, classId: "warrior", raceId });

      expect(derived("centaur").size).toBe("large");
      expect(derived("centaur").movement.land).toBe(12);
      expect(derived("pteros").movement.flight!.movement).toBe(12);
    });

    test("Golem usa Defesa, tamanho e deslocamento do chassi escolhido", () => {
      const derived = (
        raceChoices: RaceSelections,
        extra?: Partial<StatsInput>,
      ) =>
        statsOf({
          attributes: ZERO,
          classId: "warrior",
          raceId: "golem",
          raceChoices,
          ...extra,
        });
      const burdened = { wearingHeavyArmor: true, overloaded: true };

      expect(derived({}).defense).toBe(12);
      expect(derived({}).movement.land).toBe(6);
      expect(derived({ chassis: "barro" }).defense).toBe(10);
      expect(derived({ chassis: "barro" }).movement.land).toBe(9);
      expect(derived({ chassis: "pedra" }).movement.land).toBe(6);
      expect(derived({ golemSize: "large" }).size).toBe("large");
      expect(derived({ golemSize: "medium" }).size).toBe("medium");
      // Bronze ignora a penalidade de armaduras pesadas e de carga.
      expect(derived({ chassis: "bronze" }, burdened).movement.land).toBe(9);
      expect(derived({ chassis: "barro" }, burdened).movement.land).toBe(3);
    });

    test("Calcula PV e PM de personagem multiclasse", () => {
      const result = calculateMulticlassStats({
        attributes: { constitution: 2, dexterity: 1, intelligence: 3 },
        classLevels: { warrior: 1, arcanist: 3 },
        primaryClassId: "arcanist",
        classChoices: { arcanist: { magicPath: "wizard" } },
      });

      expect(result.characterLevel).toBe(4);
      expect(result.maximumHitPoints).toBe(25);
      expect(result.maximumMana).toBe(24);
    });

    test("Aplica o bônus de Abençoado uma única vez na multiclasse", () => {
      const result = calculateMulticlassStats({
        attributes: { constitution: 0, charisma: 3, dexterity: 0 },
        classLevels: { paladin: 2, warrior: 1 },
        primaryClassId: "paladin",
      });

      expect(result.maximumMana).toBe(12);
    });

    test("Não acumula duas vezes o mesmo atributo nos PM de uma multiclasse", () => {
      const clericDruid = calculateMulticlassStats({
        attributes: { constitution: 0, wisdom: 3, dexterity: 0 },
        classLevels: { cleric: 1, druid: 1 },
        primaryClassId: "cleric",
      });

      expect(clericDruid.maximumMana).toBe(12);

      const bardPaladin = calculateMulticlassStats({
        attributes: { constitution: 0, charisma: 3, dexterity: 0 },
        classLevels: { bard: 1, paladin: 1 },
        primaryClassId: "paladin",
      });

      expect(bardPaladin.maximumMana).toBe(10);

      const withClassPowerBonus = calculateMulticlassStats({
        attributes: { constitution: 0, wisdom: 3, dexterity: 0 },
        classLevels: { cleric: 1, druid: 1 },
        primaryClassId: "cleric",
        additionalManaBonusAttributes: ["wisdom"],
      });

      expect(withClassPowerBonus.maximumMana).toBe(12);
    });

    test("Calcula a Defesa de Nobre e Bucaneiro em multiclasse", () => {
      const nobleBuccaneer = calculateMulticlassStats({
        attributes: { constitution: 0, dexterity: 4, charisma: 3 },
        classLevels: { noble: 1, buccaneer: 3 },
        primaryClassId: "noble",
      });

      expect(nobleBuccaneer.defense).toBe(18);
    });

    test("Não concede PV iniciais da segunda classe na multiclasse", () => {
      const result = calculateMulticlassStats({
        attributes: { constitution: 0, dexterity: 0 },
        classLevels: { arcanist: 1, barbarian: 1 },
        primaryClassId: "arcanist",
        classChoices: { arcanist: { magicPath: "wizard" } },
      });

      expect(result.maximumHitPoints).toBe(14);
    });

    test("Rejeita mais de 20 níveis de personagem", () => {
      expect(() =>
        calculateMulticlassStats({
          attributes: {},
          classLevels: { arcanist: 20, warrior: 1 },
          primaryClassId: "arcanist",
          classChoices: { arcanist: { magicPath: "wizard" } },
        }),
      ).toThrow("A soma dos níveis de classe deve estar entre 1 e 20.");
    });

    test("Rejeita níveis de classe negativos ou não inteiros", () => {
      expect(() =>
        calculateMulticlassStats({
          attributes: {},
          classLevels: { arcanist: 2, warrior: -1 },
          primaryClassId: "arcanist",
          classChoices: { arcanist: { magicPath: "wizard" } },
        }),
      ).toThrow("O nível de cada classe deve estar entre 0 e 20.");
    });

    test("Exige classe inicial explícita para personagens multiclasse", () => {
      expect(() =>
        calculateMulticlassStats({
          attributes: { constitution: 0 },
          classLevels: { arcanist: 1, barbarian: 1 },
          classChoices: { arcanist: { magicPath: "wizard" } },
        }),
      ).toThrow("Informe a classe em que o personagem começou.");
    });

    test("Soma PV, PM e Defesa adicionais e os bônus dos poderes gerais", () => {
      const statsWith = (extra: Partial<StatsInput>) =>
        calculateMulticlassStats({
          attributes: { constitution: 1, dexterity: 1 },
          classLevels: { warrior: 3, rogue: 2 },
          primaryClassId: "warrior",
          ...extra,
        });
      const base = statsWith({});
      const improved = statsWith({
        additionalHitPoints: 4,
        additionalMana: 3,
        otherDefense: 1,
        generalPowerIds: ["vitalidade", "vontade-de-ferro", "esquiva"],
      });

      expect(improved.maximumHitPoints - base.maximumHitPoints).toBe(4 + 5);
      expect(improved.maximumMana - base.maximumMana).toBe(3 + 2);
      expect(improved.defense - base.defense).toBe(1 + 2);
    });
  });

  describe(".getCharacterClassProgression()", () => {
    test("Consolida características e escolhas de poder por nível de classe", () => {
      const result = getCharacterClassProgression({
        arcanist: 3,
        warrior: 2,
      });

      expect(result.characterLevel).toBe(5);
      expect(result.classPowerChoices).toBe(3);
      expect(result.classes[0]!.levels[0]!.features).toContain("arcanist-path");
      expect(result.classes[1]!.levels[0]!.features).toContain(
        "special-attack-4",
      );
    });

    test("Rejeita progressão acima do 20º nível total", () => {
      expect(() =>
        getCharacterClassProgression({ arcanist: 20, warrior: 1 }),
      ).toThrow("A soma dos níveis de classe deve estar entre 1 e 20.");
    });
  });
});

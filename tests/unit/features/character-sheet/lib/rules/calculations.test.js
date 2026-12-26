import {
  calculateDerivedStats,
  calculateMovement,
  calculateSkillBonus,
  getCombatManeuverSizeModifier,
} from "@/features/character-sheet/lib/rules/calculations.js";

const ZERO = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};

describe("features/character-sheet/lib/rules/calculations.js", () => {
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

  describe(".calculateDerivedStats()", () => {
    test("Calcula PV, PM e Defesa de um arcanista de 1º nível", () => {
      expect(
        calculateDerivedStats({
          attributes: { constitution: 2, dexterity: 3 },
          classId: "arcanist",
          classChoices: { magicPath: "wizard" },
        }),
      ).toEqual({
        level: 1,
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

    test("Nobre usa Carisma na Defesa com Autoconfiança", () => {
      expect(
        calculateDerivedStats({
          attributes: { dexterity: 4, charisma: 2 },
          classId: "noble",
        }).defense,
      ).toBe(12);
    });

    test("Bucaneiro usa Carisma na Defesa com Insolência", () => {
      expect(
        calculateDerivedStats({
          attributes: { dexterity: 2, charisma: 3 },
          classId: "buccaneer",
        }).defense,
      ).toBe(13);
    });

    test("Insolência acompanha o nível do bucaneiro", () => {
      expect(
        calculateDerivedStats({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "buccaneer",
          level: 3,
        }).defense,
      ).toBe(16);
    });

    test("Nobre soma a armadura sem perder Autoconfiança", () => {
      expect(
        calculateDerivedStats({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "noble",
          armorDefense: 8,
          wearingHeavyArmor: true,
        }).defense,
      ).toBe(18);
    });

    test("Armadura pesada anula a Insolência", () => {
      expect(
        calculateDerivedStats({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "buccaneer",
          level: 3,
          wearingHeavyArmor: true,
        }).defense,
      ).toBe(10);
    });

    test("Imobilizado anula a Insolência", () => {
      expect(
        calculateDerivedStats({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "buccaneer",
          level: 3,
          immobile: true,
        }).defense,
      ).toBe(12);
    });

    test("Permite Carisma na Defesa com armadura pesada quando o poder autoriza", () => {
      expect(
        calculateDerivedStats({
          attributes: { dexterity: 2, charisma: 4 },
          classId: "noble",
          armorDefense: 8,
          wearingHeavyArmor: true,
          allowCharismaInHeavyArmor: true,
        }).defense,
      ).toBe(22);
    });

    test("Aplica os efeitos derivados de Vitalidade, Vontade de Ferro e Esquiva", () => {
      const result = calculateDerivedStats({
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
      const result = calculateDerivedStats({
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
      const result = calculateDerivedStats({
        attributes: { constitution: -5, dexterity: 0 },
        classId: "arcanist",
        classChoices: { magicPath: "wizard" },
        level: 3,
      });

      expect(result.maximumHitPoints).toBe(5);
    });

    test("Soma o atributo-chave aos PM das classes conjuradoras", () => {
      const attributes = { charisma: 3, wisdom: 2 };

      expect(
        calculateDerivedStats({ attributes, classId: "bard" }).maximumMana,
      ).toBe(7);
      expect(
        calculateDerivedStats({ attributes, classId: "cleric" }).maximumMana,
      ).toBe(7);
      expect(
        calculateDerivedStats({ attributes, classId: "druid" }).maximumMana,
      ).toBe(6);
    });

    test("Aplica o Carisma de Abençoado uma única vez aos PM do paladino", () => {
      const attributes = { charisma: 3 };

      expect(
        calculateDerivedStats({ attributes, classId: "paladin" }).maximumMana,
      ).toBe(6);
      expect(
        calculateDerivedStats({ attributes, classId: "paladin", level: 3 })
          .maximumMana,
      ).toBe(12);
    });

    test("Exige a escolha do atributo-chave do arcanista", () => {
      expect(() =>
        calculateDerivedStats({ attributes: {}, classId: "arcanist" }),
      ).toThrow("Escolha um atributo-chave válido para a classe.");
    });

    test("Rejeita nível fora da faixa de personagem", () => {
      expect(() =>
        calculateDerivedStats({
          attributes: {},
          classId: "arcanist",
          level: 21,
        }),
      ).toThrow("O nível do personagem deve estar entre 1 e 20.");
    });

    test("Aplica bônus raciais de PV, PM e Defesa", () => {
      const dwarf = calculateDerivedStats({
        attributes: { constitution: 2, dexterity: 0 },
        classId: "barbarian",
        raceId: "dwarf",
        level: 2,
      });

      expect(dwarf.maximumHitPoints).toBe(38);

      const elf = calculateDerivedStats({
        attributes: { constitution: 0, dexterity: 0, intelligence: 2 },
        classId: "arcanist",
        raceId: "elf",
        classChoices: { magicPath: "wizard" },
        level: 3,
      });

      expect(elf.maximumMana).toBe(23);

      const golem = calculateDerivedStats({
        attributes: { constitution: 0, dexterity: 1 },
        classId: "warrior",
        raceId: "golem",
      });

      expect(golem.defense).toBe(13);
    });

    test("Orc soma a Força aos pontos de vida", () => {
      const hitPoints = (raceId, strength) =>
        calculateDerivedStats({
          attributes: { ...ZERO, strength, constitution: 1 },
          classId: "warrior",
          raceId,
        }).maximumHitPoints;

      expect(hitPoints("orc", 3) - hitPoints("orc", 0)).toBe(3);
      expect(hitPoints("minotaur", 3) - hitPoints("minotaur", 0)).toBe(0);
    });

    test("Com raça de tamanho e deslocamento próprios", () => {
      const derived = (raceId) =>
        calculateDerivedStats({ attributes: ZERO, classId: "warrior", raceId });

      expect(derived("centaur").size).toBe("large");
      expect(derived("centaur").movement.land).toBe(12);
      expect(derived("pteros").movement.flight.movement).toBe(12);
    });

    test("Golem usa Defesa, tamanho e deslocamento do chassi escolhido", () => {
      const derived = (raceChoices, extra) =>
        calculateDerivedStats({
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

    test("Kliren recebe o bônus de Ofício só na especialização escolhida", () => {
      const bonusFor = (skillSpecialization) =>
        calculateSkillBonus({
          skillId: "craft",
          attributes: { intelligence: 2 },
          level: 1,
          trained: true,
          raceId: "kliren",
          raceChoices: { vanguardCraftSpecialization: "Alquimista" },
          skillSpecialization,
        });

      expect(bonusFor("alquimísta")).toBe(6);
      expect(bonusFor("armeiro")).toBe(4);
      expect(bonusFor(undefined)).toBe(4);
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
      const bonus = (raceId) =>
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

  describe(".getCombatManeuverSizeModifier()", () => {
    test("Com raça minúscula, pequena e média", () => {
      expect(getCombatManeuverSizeModifier({ raceId: "sylph" })).toBe(-5);
      expect(getCombatManeuverSizeModifier({ raceId: "goblin" })).toBe(-2);
      expect(getCombatManeuverSizeModifier({ raceId: "human" })).toBe(0);
    });
  });
});

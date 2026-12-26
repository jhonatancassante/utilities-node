import {
  calculateMulticlassStats,
  getCharacterLevel,
  getCharacterClassProgression,
  getPaladinVirtueManaBonus,
  getSkillLevelBonus,
  getSkillTrainingBonus,
} from "@/features/character-sheet/lib/rules/progression.js";

describe("features/character-sheet/lib/rules/progression.js", () => {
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

      expect(nobleBuccaneer.defense).toBe(14);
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
      const statsWith = (extra) =>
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
      expect(result.classes[0].levels[0].features).toContain("arcanist-path");
      expect(result.classes[1].levels[0].features).toContain(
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

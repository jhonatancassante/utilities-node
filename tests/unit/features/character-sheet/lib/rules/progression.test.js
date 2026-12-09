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
  });

  describe(".getSkillTrainingBonus()", () => {
    test("Calcula os bônus de perícia treinada e não treinada", () => {
      expect(getSkillTrainingBonus(6)).toBe(2);
      expect(getSkillTrainingBonus(7)).toBe(4);
      expect(getSkillTrainingBonus(15)).toBe(6);
      expect(getSkillLevelBonus(7)).toBe(3);
      expect(getSkillLevelBonus(20)).toBe(10);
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

    test("Soma o bônus de PM das Virtudes Paladinescas", () => {
      expect([0, 1, 2, 3, 4, 5, 6].map(getPaladinVirtueManaBonus)).toEqual([
        0, 1, 3, 6, 10, 15, 15,
      ]);

      const base = calculateMulticlassStats({
        attributes: { constitution: 0, charisma: 2 },
        classLevels: { paladin: 3 },
        primaryClassId: "paladin",
      });
      const withVirtues = calculateMulticlassStats({
        attributes: { constitution: 0, charisma: 2 },
        classLevels: { paladin: 3 },
        primaryClassId: "paladin",
        additionalMana: getPaladinVirtueManaBonus(2),
      });

      expect(withVirtues.maximumMana - base.maximumMana).toBe(3);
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
      ).toThrow();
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
      ).toThrow();
    });
  });
});

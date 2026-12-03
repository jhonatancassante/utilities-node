import {
  getArcanistFamiliarOption,
  getAvailableClassPowers,
  getBarbarianTotem,
  getClassPowers,
  getDruidAnimalCompanionType,
  getHunterTrapRules,
  validateClassPowerSelection,
} from "@/features/tormenta20-character-creator/lib/rules-engine/class-powers.js";

const classIds = [
  "arcanist",
  "barbarian",
  "bard",
  "buccaneer",
  "hunter",
  "knight",
  "cleric",
  "druid",
  "warrior",
  "inventor",
  "rogue",
  "fighter",
  "noble",
  "paladin",
];

describe("poderes específicos de classe", () => {
  test("possui catálogo para as 14 classes", () => {
    for (const classId of classIds) {
      expect(getClassPowers(classId).length).toBeGreaterThan(0);
    }
  });

  test("não permite escolher poder de classe antes do 2º nível", () => {
    expect(
      getAvailableClassPowers("arcanist", {
        classLevel: 1,
        classPath: "bruxo",
        trainedSkills: ["craft-alchemist"],
      }),
    ).toEqual([]);
  });

  test("filtra os poderes de Bruxo de acordo com o caminho e os treinamentos", () => {
    const powers = getAvailableClassPowers("arcanist", {
      classLevel: 2,
      classPath: "bruxo",
      trainedSkills: ["craft-alchemist"],
    });

    expect(powers.map(({ id }) => id)).toContain("witch-cauldron");
    expect(powers.map(({ id }) => id)).not.toContain("arcane-scribe");
  });

  test("valida os requisitos de um poder de classe", () => {
    expect(
      validateClassPowerSelection({
        classId: "bard",
        powerIds: ["star-power"],
        character: { classLevel: 6 },
      }).valid,
    ).toBe(true);
  });

  test("rejeita poder cujo requisito de nível não foi atendido", () => {
    expect(
      validateClassPowerSelection({
        classId: "bard",
        powerIds: ["star-power"],
        character: { classLevel: 5 },
      }).valid,
    ).toBe(false);
  });

  test("exige instrumento e treinamento para poderes de Música", () => {
    expect(
      getAvailableClassPowers("bard", { classLevel: 2 }).map(({ id }) => id),
    ).not.toContain("music-fascinating-ballad");

    expect(
      getAvailableClassPowers("bard", {
        classLevel: 2,
        trainedSkills: ["performance"],
        hasMusicalInstrument: true,
      }).map(({ id }) => id),
    ).toContain("music-fascinating-ballad");
  });

  test("permite repetir poderes explicitamente repetíveis", () => {
    expect(
      validateClassPowerSelection({
        classId: "arcanist",
        powerIds: ["magical-knowledge", "magical-knowledge"],
        character: { classLevel: 3 },
      }).valid,
    ).toBe(true);
  });

  test("retorna os benefícios das opções de Familiar", () => {
    expect(getArcanistFamiliarOption("butterfly").effect).toEqual({
      spellSaveDc: { will: 1 },
    });
  });

  test("retorna a magia concedida pelo animal totêmico", () => {
    expect(getBarbarianTotem("bear").spell).toBe("vitalidade-fantasma");
  });

  test("cataloga os tipos de companheiro animal do Druida", () => {
    expect(getDruidAnimalCompanionType("guardian").examples).toContain("Urso");
  });

  test("disponibiliza as regras compartilhadas das armadilhas do Caçador", () => {
    expect(getHunterTrapRules()).toMatchObject({
      preparationAction: "full",
      manaCost: 3,
      area: "3m-square-adjacent",
    });
  });

  test("inclui os poderes de classe que dependem de opções específicas", () => {
    expect(getClassPowers("inventor").map(({ id }) => id)).toContain("prototype-automaton");
    expect(getClassPowers("hunter").map(({ id }) => id)).toContain("animal-companion");
    expect(getClassPowers("warrior").map(({ id }) => id)).toContain("demolishing-blow");
  });
});

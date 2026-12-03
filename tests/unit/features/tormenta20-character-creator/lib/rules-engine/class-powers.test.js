import {
  getArcanistFamiliarOption,
  evaluateClassPowerRequirements,
  getAvailableClassPowers,
  getBarbarianTotem,
  getClassPowers,
  getDruidAnimalCompanionType,
  getDruidWildShapeForm,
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
      const powers = getClassPowers(classId);

      expect(powers.length).toBeGreaterThan(0);
      expect(
        powers.every(
          ({ description }) =>
            typeof description === "string" && description.length > 0,
        ),
      ).toBe(true);
    }
  });

  test("retorna os pré-requisitos não atendidos para exibição na ficha", () => {
    const result = evaluateClassPowerRequirements(
      "arcanist",
      { requirements: ["attribute:strength:2", "class-level:3"] },
      {
        classLevels: { arcanist: 3 },
        attributes: { strength: -1 },
      },
    );

    expect(result).toEqual({
      eligible: false,
      missing: ["attribute:strength:2"],
    });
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

  test("não libera poderes de uma classe ausente na multiclasse", () => {
    expect(
      getAvailableClassPowers("arcanist", {
        classLevels: { warrior: 8 },
        classLevel: 8,
      }),
    ).toEqual([]);
  });

  test("usa o nível específico da classe para validar requisitos", () => {
    expect(
      validateClassPowerSelection({
        classId: "bard",
        powerIds: ["star-power"],
        character: {
          classLevels: { warrior: 8, bard: 5 },
          classLevel: 8,
        },
      }).valid,
    ).toBe(false);
  });

  test("não usa o nível geral quando a classe possui nível zero no mapa", () => {
    expect(
      getAvailableClassPowers("arcanist", {
        classLevels: { warrior: 8, arcanist: 0 },
        classLevel: 8,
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

  test("cataloga todos os tipos de companheiro animal do Druida", () => {
    expect(getDruidAnimalCompanionType("guardian").examples).toContain("Urso");
    expect(getDruidAnimalCompanionType("mount").role).toBe("mount");
    expect(getDruidAnimalCompanionType("combatant").role).toBe("melee-combat");
  });

  test("resolve a forma selvagem veloz com uma escolha de deslocamento", () => {
    expect(
      getDruidWildShapeForm({
        formId: "swift",
        tier: "improved",
        classLevel: 6,
        movementType: "climb",
      }).rules.selectedMovement,
    ).toEqual({ type: "climb", value: 12 });
  });

  test("exige o nível correto para formas selvagens aprimoradas", () => {
    expect(() =>
      getDruidWildShapeForm({
        formId: "ferocious",
        tier: "improved",
        classLevel: 5,
      }),
    ).toThrow("A forma aprimorada exige pelo menos 6 níveis de druida.");
  });

  test("disponibiliza as regras compartilhadas das armadilhas do Caçador", () => {
    expect(getHunterTrapRules()).toMatchObject({
      preparationAction: "full",
      manaCost: 3,
      area: "3m-square-adjacent",
    });
  });

  test("inclui os poderes de classe que dependem de opções específicas", () => {
    expect(getClassPowers("inventor").map(({ id }) => id)).toContain(
      "prototype-automaton",
    );
    expect(getClassPowers("hunter").map(({ id }) => id)).toContain(
      "animal-companion",
    );
    expect(getClassPowers("warrior").map(({ id }) => id)).toContain(
      "demolishing-blow",
    );
  });
});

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

  test("contém 296 poderes reais e separa as quatro escolhas de habilidades de classe", () => {
    const expectedCounts = {
      arcanist: 21,
      barbarian: 20,
      bard: 20,
      buccaneer: 19,
      hunter: 23,
      knight: 20,
      cleric: 18,
      druid: 22,
      warrior: 19,
      inventor: 30,
      rogue: 20,
      fighter: 23,
      noble: 18,
      paladin: 23,
    };
    const actualCounts = Object.fromEntries(
      classIds.map((classId) => [classId, getClassPowers(classId).length]),
    );

    expect(actualCounts).toEqual(expectedCounts);
    expect(
      Object.values(actualCounts).reduce((total, count) => total + count, 0),
    ).toBe(296);
    expect(getClassPowers("knight").map(({ id }) => id)).not.toEqual(
      expect.arrayContaining(["bastion", "mount"]),
    );
    expect(getClassPowers("paladin").map(({ id }) => id)).not.toEqual(
      expect.arrayContaining(["holy-aegis", "sacred-mount"]),
    );
  });

  test("aplica pré-requisitos corrigidos de atributos, poderes e escolhas de classe", () => {
    const noble = getAvailableClassPowers("noble", {
      classLevel: 8,
      classPowerIds: ["silver-tongue"],
    });
    const inventor = getAvailableClassPowers("inventor", {
      classLevel: 10,
      attributes: { intelligence: 3, wisdom: 3 },
      classPowerIds: ["alchemist-initiate"],
    });
    const rogue = getAvailableClassPowers("rogue", {
      classLevel: 2,
      attributes: { intelligence: 1 },
    });
    const druid = getAvailableClassPowers("druid", { classLevel: 18 });
    const knight = getAvailableClassPowers("knight", {
      classLevel: 5,
      classFeatureChoices: { knight: { knightPath: "mount" } },
    });

    expect(noble.map(({ id }) => id)).toContain("golden-tongue");
    expect(
      getClassPowers("noble").find(({ id }) => id === "noble-title").effect
        .requiresLandsOrServiceToNoble,
    ).toBe(true);
    expect(
      getClassPowers("knight").find(({ id }) => id === "noble-title").effect
        .requiresLandsOrServiceToNoble,
    ).toBe(true);
    expect(
      getClassPowers("noble").find(({ id }) => id === "golden-tongue").effect,
    ).toMatchObject({
      action: "standard",
      manaCost: 4,
      isMagical: false,
    });
    expect(
      getClassPowers("rogue").find(({ id }) => id === "formidable-escape")
        .effect,
    ).toMatchObject({
      movementBonus: 3,
      acrobaticsBonus: 5,
      athleticsBonus: 5,
      ignoresDifficultTerrainMovementPenalty: true,
      restrictedToEscapeActions: true,
    });
    expect(inventor.map(({ id }) => id)).toContain("master-alchemist");
    expect(rogue.map(({ id }) => id)).toContain("formidable-escape");
    expect(druid.map(({ id }) => id)).toContain("primal-form");
    expect(knight.map(({ id }) => id)).toContain("brave-mount");
    expect(
      getAvailableClassPowers("knight", {
        classLevel: 5,
        classFeatureChoices: { knight: { knightPath: "bastion" } },
      }).map(({ id }) => id),
    ).not.toContain("brave-mount");
    expect(
      getAvailableClassPowers("inventor", {
        classLevel: 10,
        attributes: { intelligence: 2, wisdom: 3 },
        classPowerIds: ["alchemist-initiate"],
      }).map(({ id }) => id),
    ).not.toContain("master-alchemist");
    expect(
      getAvailableClassPowers("noble", {
        classLevel: 8,
        classPowerIds: [],
      }).map(({ id }) => id),
    ).not.toContain("golden-tongue");
  });

  test("impede Arma Sagrada para devotos de Lena e Marah e exige arma preferida", () => {
    const azgher = getAvailableClassPowers("paladin", {
      classLevel: 2,
      deity: "azgher",
    });
    const lena = getAvailableClassPowers("paladin", {
      classLevel: 2,
      deity: "lena",
    });
    const marah = getAvailableClassPowers("paladin", {
      classLevel: 2,
      deity: "marah",
    });
    const sacredWeapon = getClassPowers("paladin").find(
      ({ id }) => id === "sacred-weapon",
    );

    expect(azgher.map(({ id }) => id)).toContain("sacred-weapon");
    expect(lena.map(({ id }) => id)).not.toContain("sacred-weapon");
    expect(marah.map(({ id }) => id)).not.toContain("sacred-weapon");
    expect(sacredWeapon.effect.requiresDeityFavoredWeapon).toBe(true);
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

  test("Maestria em Perícia não concede bônus fixo e usa escolha de 10", () => {
    const mastery = getClassPowers("inventor").find(
      ({ id }) => id === "skill-mastery",
    );

    expect(mastery.repeatable).toBeUndefined();
    expect(mastery.effect).toEqual({
      selectedSkillCount: "intelligence",
      skillTestOption: "choose-10",
      manaCost: 1,
      excludesAttackTests: true,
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

import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import {
  getArcanistFamiliarOption,
  evaluateClassPowerRequirements,
  getAvailableClassPowers,
  getClassPowers,
  getDruidWildShapeForm,
  validateClassPowerSelection,
} from "@/features/character-sheet/lib/rules/class-powers.js";

describe("features/character-sheet/lib/rules/class-powers.js", () => {
  describe(".getClassPowers()", () => {
    test("Toda classe do catálogo tem poderes específicos", () => {
      for (const classId of Object.keys(classes)) {
        expect(getClassPowers(classId).length).toBeGreaterThan(0);
      }
    });

    test("Não lista como poder as escolhas de habilidade de classe", () => {
      const knight = getClassPowers("knight").map(({ id }) => id);
      const paladin = getClassPowers("paladin").map(({ id }) => id);

      expect(knight).not.toContain("bastion");
      expect(knight).not.toContain("mount");
      expect(paladin).not.toContain("holy-aegis");
      expect(paladin).not.toContain("sacred-mount");
    });
  });

  describe(".getAvailableClassPowers()", () => {
    test("Libera Língua de Ouro para o nobre que tem Língua de Prata", () => {
      const options = { classLevel: 8, classPowerIds: ["silver-tongue"] };

      expect(
        getAvailableClassPowers("noble", options).map(({ id }) => id),
      ).toContain("golden-tongue");
      expect(
        getAvailableClassPowers("noble", {
          classLevel: 8,
          classPowerIds: [],
        }).map(({ id }) => id),
      ).not.toContain("golden-tongue");
    });

    test("Exige Inteligência 3 e Iniciado em Alquimia para Mestre Alquimista", () => {
      const base = { classLevel: 10, classPowerIds: ["alchemist-initiate"] };
      const ids = (attributes) =>
        getAvailableClassPowers("inventor", { ...base, attributes }).map(
          ({ id }) => id,
        );

      expect(ids({ intelligence: 3, wisdom: 3 })).toContain("master-alchemist");
      expect(ids({ intelligence: 2, wisdom: 3 })).not.toContain(
        "master-alchemist",
      );
    });

    test("Libera Fuga Formidável para o ladino com Inteligência 1", () => {
      const options = getAvailableClassPowers("rogue", {
        classLevel: 2,
        attributes: { intelligence: 1 },
      });

      expect(options.map(({ id }) => id)).toContain("formidable-escape");
    });

    test("Libera Forma Primal para o druida de nível 18", () => {
      expect(
        getAvailableClassPowers("druid", { classLevel: 18 }).map(
          ({ id }) => id,
        ),
      ).toContain("primal-form");
    });

    test("Libera Montaria Corajosa só para o cavaleiro do caminho da montaria", () => {
      const ids = (knightPath) =>
        getAvailableClassPowers("knight", {
          classLevel: 5,
          classFeatureChoices: { knight: { knightPath } },
        }).map(({ id }) => id);

      expect(ids("mount")).toContain("brave-mount");
      expect(ids("bastion")).not.toContain("brave-mount");
    });

    test("Impede Arma Sagrada para devotos de Lena e Marah e exige arma preferida", () => {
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

    test("Não permite escolher poder de classe antes do 2º nível", () => {
      expect(
        getAvailableClassPowers("arcanist", {
          classLevel: 1,
          classPath: "witch",
          trainedSkills: ["craft-alchemist"],
        }),
      ).toEqual([]);
    });

    test("Não libera poderes de uma classe ausente na multiclasse", () => {
      expect(
        getAvailableClassPowers("arcanist", {
          classLevels: { warrior: 8 },
          classLevel: 8,
        }),
      ).toEqual([]);
    });

    test("Não usa o nível geral quando a classe possui nível zero no mapa", () => {
      expect(
        getAvailableClassPowers("arcanist", {
          classLevels: { warrior: 8, arcanist: 0 },
          classLevel: 8,
        }),
      ).toEqual([]);
    });

    test("Filtra os poderes de Bruxo de acordo com o caminho e os treinamentos", () => {
      const powers = getAvailableClassPowers("arcanist", {
        classLevel: 2,
        classPath: "witch",
        trainedSkills: ["craft-alchemist"],
      });

      expect(powers.map(({ id }) => id)).toContain("witch-cauldron");
      expect(powers.map(({ id }) => id)).not.toContain("arcane-scribe");
    });

    test("Exige instrumento e treinamento para poderes de Música", () => {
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
  });

  describe(".evaluateClassPowerRequirements()", () => {
    test("Retorna os pré-requisitos não atendidos para exibição na ficha", () => {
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
  });

  describe(".getClassPowers() — Pré-requisitos do Jogo do Ano v1.3", () => {
    const requirementsOf = (classId, powerId) =>
      getClassPowers(classId).find(({ id }) => id === powerId).requirements;

    test("Poderes do Lutador seguem a cadeia do livro", () => {
      expect(requirementsOf("fighter", "grapple")).toEqual([
        "attribute:intelligence:1",
        "power:ground-fighter",
        "class-level:4",
      ]);
      expect(requirementsOf("fighter", "immobilization")).toEqual([
        "power:grapple",
        "class-level:8",
      ]);
      expect(requirementsOf("fighter", "devastating-sequence")).toEqual([
        "power:brawling",
        "class-level:12",
      ]);
    });

    test("Poderes do Inventor, Ladino e Druida seguem o livro", () => {
      expect(requirementsOf("inventor", "engineer")).toEqual([
        "attribute:intelligence:3",
        "trained:craft-engineer",
      ]);
      expect(requirementsOf("inventor", "grenadier")).toEqual([
        "power:battle-alchemist",
      ]);
      expect(requirementsOf("inventor", "potent-invention")).toEqual([]);
      expect(requirementsOf("rogue", "mana-theft")).toEqual([
        "power:magic-trick",
        "class-level:7",
      ]);
      expect(requirementsOf("druid", "animal-companion")).toEqual([]);
    });

    test("Solidez não exige proficiência com escudos", () => {
      expect(requirementsOf("knight", "solidity")).toEqual([]);
      expect(requirementsOf("warrior", "solidity")).toEqual([]);
    });
  });

  describe(".validateClassPowerSelection()", () => {
    test("Usa o nível específico da classe para validar requisitos", () => {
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

    test("Valida os requisitos de um poder de classe", () => {
      expect(
        validateClassPowerSelection({
          classId: "bard",
          powerIds: ["star-power"],
          character: { classLevel: 6 },
        }).valid,
      ).toBe(true);
    });

    test("Rejeita poder cujo requisito de nível não foi atendido", () => {
      expect(
        validateClassPowerSelection({
          classId: "bard",
          powerIds: ["star-power"],
          character: { classLevel: 5 },
        }).valid,
      ).toBe(false);
    });

    test("Permite repetir poderes explicitamente repetíveis", () => {
      expect(
        validateClassPowerSelection({
          classId: "arcanist",
          powerIds: ["magical-knowledge", "magical-knowledge"],
          character: { classLevel: 3 },
        }).valid,
      ).toBe(true);
    });
  });

  describe(".getArcanistFamiliarOption()", () => {
    test("Retorna os benefícios das opções de Familiar", () => {
      expect(getArcanistFamiliarOption("butterfly").effect).toEqual({
        spellSaveDc: { will: 1 },
      });
    });
  });

  describe(".getDruidWildShapeForm()", () => {
    test("Resolve a forma selvagem veloz com uma escolha de deslocamento", () => {
      expect(
        getDruidWildShapeForm({
          formId: "swift",
          tier: "improved",
          classLevel: 6,
          movementType: "climb",
        }).rules.selectedMovement,
      ).toEqual({ type: "climb", value: 12 });
    });

    test("Exige o nível correto para formas selvagens aprimoradas", () => {
      expect(() =>
        getDruidWildShapeForm({
          formId: "ferocious",
          tier: "improved",
          classLevel: 5,
        }),
      ).toThrow("A forma aprimorada exige pelo menos 6 níveis de druida.");
    });
  });
});

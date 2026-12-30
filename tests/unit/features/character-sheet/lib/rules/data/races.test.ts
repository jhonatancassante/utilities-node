import {
  getRaceFeatureDetails,
  races,
  resolveRaceVariant,
  type RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";

const featureIds = (raceId: string, choices: RaceSelections) =>
  getRaceFeatureDetails(raceId, choices).map(({ id }) => id);

describe("features/character-sheet/lib/rules/data/races.ts", () => {
  describe(".resolveRaceVariant()", () => {
    const golem = (choices: RaceSelections) =>
      resolveRaceVariant("golem", choices);

    test("Golem sem escolhas é o golem de ferro médio do Livro Base", () => {
      const iron = golem({ chassis: "ferro" });

      expect(golem({})).toBe(races.golem);
      expect(iron!.attributeModifiers).toEqual(races.golem!.attributeModifiers);
      expect(iron!.traits).toEqual(races.golem!.traits);
    });

    test("Golem soma os modificadores do chassi e do tamanho aos da base", () => {
      // Golem base: Força +1 e Carisma –1.
      expect(golem({ chassis: "carne" })!.attributeModifiers).toEqual({
        strength: 2,
        constitution: 2,
        charisma: -2,
      });
      expect(
        golem({ chassis: "espelhos", golemSize: "large" })!.attributeModifiers,
      ).toEqual({
        strength: 1,
        constitution: -1,
        wisdom: 1,
        charisma: 1,
        dexterity: -1,
      });
      // Só com o tamanho, o chassi continua sendo o de ferro.
      expect(golem({ golemSize: "small" })!.attributeModifiers).toEqual({
        strength: 2,
        constitution: 1,
        charisma: -1,
        dexterity: 1,
      });
    });

    test("Golem troca os traços do chassi e mantém os da raça", () => {
      const clay = golem({ chassis: "barro", golemSize: "small" })!.traits;
      const bronze = golem({ chassis: "bronze" })!.traits;

      // Defesa, penalidade e deslocamento reduzido são só do ferro.
      expect(clay!.defenseBonus).toBeUndefined();
      expect(clay!.armorPenalty).toBeUndefined();
      expect(clay!.movement).toBeUndefined();
      expect(clay!.creatureType).toBe(races.golem!.traits!.creatureType);
      expect(clay!.size).toBe("small");
      // Só o bronze veste a armadura no tempo normal.
      expect(clay!.armorDonningTimeHours).toBe(24);
      expect(bronze!.armorDonningTimeHours).toBeUndefined();
    });

    test("Golem só ganha atributos flexíveis com o chassi de bronze", () => {
      expect(golem({ chassis: "bronze" })!.flexibleBonuses!.count).toBe(2);
      expect(golem({ chassis: "pedra" })!.flexibleBonuses).toBeUndefined();
    });

    test("Criança fica uma categoria de tamanho menor, até Minúsculo", () => {
      const childSize = (raceId: string, choices?: RaceSelections) =>
        resolveRaceVariant(raceId, { ...choices, ageSmaller: true })!.traits!
          .size;

      expect(childSize("human")).toBe("small");
      expect(childSize("sylph")).toBe("tiny");
      expect(childSize("golem", { golemSize: "large" })).toBe("medium");
      expect(childSize("duende", { duendeSize: "tiny" })).toBe("tiny");
    });
  });

  describe(".getRaceFeatureDetails()", () => {
    test("Osteon com a habilidade da raça que teve em vida", () => {
      const withMemory = (type: string, featureId: string) =>
        featureIds("osteon", {
          posthumousMemory: { type, raceId: "dwarf", featureId },
        });
      const own = featureIds("osteon", {});

      expect(withMemory("humanoid-race-feature", "rock-knowledge")).toEqual([
        ...own,
        "rock-knowledge",
      ]);
      expect(withMemory("humanoid-race-feature", "inexistente")).toEqual(own);
      expect(withMemory("trained-skill", "rock-knowledge")).toEqual(own);
    });

    test("Com raça inexistente", () => {
      expect(() => getRaceFeatureDetails("inexistente")).toThrow(
        "Raça não encontrada: inexistente.",
      );
    });

    test("Raça sem habilidades condicionais devolve todas", () => {
      expect(featureIds("dwarf", {})).toEqual(races.dwarf!.features);
    });

    test("Suraggel sem linhagem, com linhagem e com herança planar", () => {
      expect(featureIds("suraggel", {})).toEqual(["divine-heritage"]);
      expect(featureIds("suraggel", { lineage: "aggelus" })).toEqual([
        "divine-heritage",
        "holy-light",
      ]);
      // A herança planar substitui a habilidade da linhagem.
      expect(
        featureIds("suraggel", { lineage: "aggelus", heritage: "pyra" }),
      ).toEqual(["divine-heritage", "heritage-pyra"]);
    });

    test("Moreau recebe só as habilidades da herança escolhida", () => {
      expect(featureIds("moreau", { lineage: "owl" })).toEqual([
        "moreau-heritage",
        "moreau-owl-watcher",
        "moreau-claws",
        "moreau-owl-wisdom",
      ]);
    });

    test("Golem com chassi e fonte de energia escolhidos", () => {
      const names = (choices: RaceSelections) =>
        getRaceFeatureDetails("golem", choices).map(({ name }) => name);

      expect(names({ chassis: "barro" })).toContain("Chassi de Barro");
      expect(names({ chassis: "barro" })).not.toContain("Chassi");
      expect(featureIds("golem", {})).toContain("chassis");
      expect(featureIds("golem", { energySource: "steam" })).toContain(
        "energy-source",
      );
      expect(featureIds("golem", { energySource: "elemental" })).toContain(
        "elemental-source",
      );
    });

    test("Duende com natureza e tamanho escolhidos", () => {
      const base = featureIds("duende", {});

      expect(
        featureIds("duende", { duendeNature: "animal", duendeSize: "tiny" }),
      ).toEqual([...base, "duende-nature-animal", "duende-size-tiny"]);
    });
  });
});

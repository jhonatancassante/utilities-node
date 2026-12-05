import { getPowerOptions } from "@/features/character-sheet/lib/power-options.js";

const emptySelection = { class: [], general: [], tormenta: [] };

describe("features/character-sheet/lib/power-options.js", () => {
  describe(".getPowerOptions()", () => {
    test("Lista os poderes de classe em ordem alfabética, com os requisitos que faltam", () => {
      const options = getPowerOptions({
        type: "class",
        classId: "arcanist",
        character: { classLevels: { arcanist: 2 } },
        selectedPowers: emptySelection,
      });
      const names = options.map(({ name }) => name);

      expect(names).toEqual(
        [...names].sort((a, b) => a.localeCompare(b, "pt-BR")),
      );

      const manaFlow = options.find(({ id }) => id === "mana-flow");

      expect(manaFlow.missingRequirements).toEqual(["Nível 10 de Arcanista"]);
    });

    test("Marca como já escolhido o poder não repetível", () => {
      const options = getPowerOptions({
        type: "class",
        classId: "arcanist",
        character: { classLevels: { arcanist: 10 } },
        selectedPowers: { ...emptySelection, class: ["mana-flow"] },
      });
      const manaFlow = options.find(({ id }) => id === "mana-flow");

      expect(manaFlow.missingRequirements).toContain(
        "Já escolhido em um nível anterior",
      );
    });

    test("Lista os poderes gerais e da Tormenta", () => {
      const general = getPowerOptions({
        type: "general",
        classId: "warrior",
        character: {},
        selectedPowers: emptySelection,
      });
      const tormenta = getPowerOptions({
        type: "tormenta",
        classId: "warrior",
        character: {},
        selectedPowers: emptySelection,
      });

      expect(general.length).toBeGreaterThan(10);
      expect(tormenta.length).toBeGreaterThan(5);
      expect(
        general.every(({ missingRequirements }) =>
          Array.isArray(missingRequirements),
        ),
      ).toBe(true);
    });

    test("Devolve lista vazia para tipo desconhecido", () => {
      expect(
        getPowerOptions({
          type: "unknown",
          classId: "warrior",
          character: {},
          selectedPowers: emptySelection,
        }),
      ).toEqual([]);
    });
  });
});

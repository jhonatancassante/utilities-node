import { getPowerOptions } from "@/features/character-sheet/lib/power-options.ts";
import { getRacePowerTier } from "@/features/character-sheet/lib/rules/race-powers.ts";
import type { SelectedPowers } from "@/features/character-sheet/lib/rules/progression-selections.ts";

// Só os tipos que os testes consultam.
const emptySelection = {
  class: [],
  general: [],
  tormenta: [],
} as Partial<SelectedPowers> as SelectedPowers;

describe("features/character-sheet/lib/power-options.ts", () => {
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

      expect(manaFlow!.missingRequirements).toEqual(["Nível 10 de Arcanista"]);
    });

    test("Marca como já escolhido o poder não repetível", () => {
      const options = getPowerOptions({
        type: "class",
        classId: "arcanist",
        character: { classLevels: { arcanist: 10 } },
        selectedPowers: { ...emptySelection, class: ["mana-flow"] },
      });
      const manaFlow = options.find(({ id }) => id === "mana-flow");

      expect(manaFlow!.missingRequirements).toContain(
        "Já escolhido em um nível anterior",
      );
    });

    test("Lista os poderes gerais indicando o requisito de atributo que falta", () => {
      const options = getPowerOptions({
        type: "general",
        classId: "warrior",
        character: {},
        selectedPowers: emptySelection,
      });

      expect(
        options.find(({ id }) => id === "acrobatico")!.missingRequirements,
      ).toEqual(["Destreza 2"]);
      expect(
        options.find(({ id }) => id === "lobo-solitario")!.missingRequirements,
      ).toEqual([]);
    });

    test("Lista os poderes da Tormenta", () => {
      const options = getPowerOptions({
        type: "tormenta",
        classId: "warrior",
        character: {},
        selectedPowers: emptySelection,
      });
      const ids = options.map(({ id }) => id);

      expect(ids).toContain("anatomia-insana");
      expect(
        options.find(({ id }) => id === "anatomia-insana")!.missingRequirements,
      ).toEqual([]);
    });

    test("Devolve lista vazia para tipo desconhecido", () => {
      expect(
        getPowerOptions({
          // @ts-expect-error tipo que não existe
          type: "unknown",
          classId: "warrior",
          character: {},
          selectedPowers: emptySelection,
        }),
      ).toEqual([]);
    });

    test("Com poderes de raça, indica o já escolhido e o limite por patamar", () => {
      const options = getPowerOptions({
        type: "race",
        racePowerContext: {
          raceId: "mashin",
          raceChoices: { energySource: "steam" },
          previousChoices: [
            { id: "aiming-aid", options: {}, tier: getRacePowerTier(1) },
          ],
          characterLevel: 2,
        },
        // Com "race", só o contexto acima é lido.
      } as Parameters<typeof getPowerOptions>[0]);
      const missingOf = (powerId: string) =>
        options.find(({ id }) => id === powerId)!.missingRequirements;

      expect(missingOf("aiming-aid")).toEqual([
        "Já escolhido",
        "Já escolheu um poder de raça neste patamar",
      ]);
      expect(missingOf("improved-legs")).toEqual([
        "Já escolheu um poder de raça neste patamar",
      ]);
    });

    test("Lista só os poderes da distinção escolhida", () => {
      const options = getPowerOptions({
        type: "distinction",
        classId: "warrior",
        character: { distinctionIds: ["knight-of-light"], powers: [] },
        selectedPowers: {
          general: [],
          class: [],
          distinction: [],
          gift: [],
        } as Partial<SelectedPowers> as SelectedPowers,
      });

      expect(options.length).toBeGreaterThan(1);
      expect(options.every(({ id }) => id.startsWith("luz-"))).toBe(true);
    });
  });
});

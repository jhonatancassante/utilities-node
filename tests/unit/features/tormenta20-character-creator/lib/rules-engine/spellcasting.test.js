import { getSpellcastingProgress } from "@/features/tormenta20-character-creator/lib/rules-engine/spellcasting.js";

describe("motor de regras de Tormenta20 — progressão de magias", () => {
  test("calcula progressão de círculos do arcanista", () => {
    expect(
      getSpellcastingProgress({
        classId: "arcanist",
        classLevel: 9,
        classPath: "bruxo",
      }),
    ).toMatchObject({
      type: "arcane",
      attribute: "intelligence",
      maximumCircle: 3,
      knownSpells: 11,
      requiresFocus: true,
    });
  });

  test("aplica a progressão limitada de magias do feiticeiro", () => {
    expect(
      getSpellcastingProgress({
        classId: "arcanist",
        classLevel: 9,
        classPath: "feiticeiro",
      }).knownSpells,
    ).toBe(7);
  });

  test("calcula magias conhecidas e memorizadas do mago", () => {
    expect(
      getSpellcastingProgress({
        classId: "arcanist",
        classLevel: 5,
        classPath: "mago",
      }),
    ).toMatchObject({
      attribute: "intelligence",
      maximumCircle: 2,
      knownSpells: 9,
      preparedSpells: 4,
      requiresGrimoire: true,
    });
  });

  test("exige as três escolas escolhidas para bardo e druida", () => {
    expect(() =>
      getSpellcastingProgress({
        classId: "bard",
        classLevel: 1,
        selectedSchools: ["evocation"],
      }),
    ).toThrow("Escolha exatamente 3 escolas de magia.");

    expect(
      getSpellcastingProgress({
        classId: "druid",
        classLevel: 6,
        selectedSchools: ["evocation", "transmutation", "conjuration"],
      }).maximumCircle,
    ).toBe(2);
  });

  test("não permite progressão de magias para classes sem conjuração", () => {
    expect(() =>
      getSpellcastingProgress({ classId: "warrior", classLevel: 1 }),
    ).toThrow();
  });
});

import {
  evaluateRequirements,
  getAvailableOptions,
  resolveChoice,
  resolveHumanVersatility,
} from "@/features/tormenta20-character-creator/lib/rules-engine/choices.js";
import { generalPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/general-powers.js";

describe("motor de regras de Tormenta20 — requisitos e escolhas", () => {
  test("bloqueia Inexpugnável sem Encouraçado", () => {
    const result = evaluateRequirements(generalPowers.impregnable.requirements, {
      level: 6,
      powers: [],
    });

    expect(result.eligible).toBe(false);
    expect(result.missing).toContain("poder armored");
  });

  test("libera Inexpugnável quando todos os requisitos são atendidos", () => {
    const result = evaluateRequirements(generalPowers.impregnable.requirements, {
      level: 6,
      powers: ["armored"],
    });

    expect(result.eligible).toBe(true);
    expect(result.missing).toEqual([]);
  });

  test("exige o nível mínimo mesmo que o poder anterior esteja escolhido", () => {
    const result = evaluateRequirements(generalPowers.impregnable.requirements, {
      level: 5,
      powers: ["armored"],
    });

    expect(result.eligible).toBe(false);
  });

  test("filtra escolhas indisponíveis por requisito e escolhas anteriores", () => {
    const options = [
      { id: "armored", requirements: { proficiency: "heavy-armor" } },
      { id: "impregnable", requirements: { power: "armored" } },
      { id: "free", requirements: {} },
    ];

    expect(
      getAvailableOptions(options, {
        level: 1,
        proficiencies: ["heavy-armor"],
        powers: [],
        selections: ["free"],
      }).map(({ id }) => id),
    ).toEqual(["armored"]);
  });

  test("valida quantidade e duplicidade das escolhas", () => {
    const options = [{ id: "one" }, { id: "two" }];

    expect(
      resolveChoice({
        options,
        selectedIds: ["one", "two"],
        character: {},
        minimum: 1,
        maximum: 2,
      }).valid,
    ).toBe(true);

    expect(
      resolveChoice({
        options,
        selectedIds: ["one", "one"],
        character: {},
        minimum: 1,
        maximum: 2,
      }).valid,
    ).toBe(false);
  });

  test("permite ao humano trocar uma perícia por um poder geral", () => {
    expect(
      resolveHumanVersatility({
        selectedSkills: ["stealth"],
        selectedGeneralPower: "combatDefense",
      }).valid,
    ).toBe(true);
  });

  test("exige duas perícias quando não escolhe poder geral", () => {
    expect(
      resolveHumanVersatility({ selectedSkills: ["stealth"] }).valid,
    ).toBe(false);
  });
});

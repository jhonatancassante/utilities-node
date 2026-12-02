import { getRuleset } from "@/features/tormenta20-character-creator/lib/rules-engine/rulesets.js";

describe("motor de regras de Tormenta20 — versões", () => {
  test("disponibiliza os catálogos da versão 1.2", () => {
    const ruleset = getRuleset("1.2");

    expect(ruleset.version).toBe("1.2");
    expect(Object.keys(ruleset.races)).toHaveLength(17);
    expect(Object.keys(ruleset.classes)).toHaveLength(14);
    expect(ruleset.skills).toHaveProperty("fight");
  });

  test("não assume silenciosamente uma versão desconhecida", () => {
    expect(() => getRuleset("1.3")).toThrow(
      "O conjunto de regras 1.3 não está disponível.",
    );
  });
});

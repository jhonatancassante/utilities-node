import {
  getDistinctionChoiceIndex,
  getDistinctionEffects,
  getEffectiveDistinctionIds,
  getLevelDistinctionId,
  setLevelDistinction,
  validateDistinctionPowerOptions,
} from "@/features/character-sheet/lib/rules/distinctions.ts";
import { distinctionPowers } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import type {
  ProgressionLevel,
  OwnedPower,
  PowerChoice,
} from "@/features/character-sheet/lib/rules/progression.ts";

const buildLevels = (
  count: number,
  extra: Record<number, Partial<ProgressionLevel>> = {},
) =>
  Array.from({ length: count }, (_, index): ProgressionLevel => ({
    classId: "warrior",
    ...extra[index + 1],
  }));

describe("features/character-sheet/lib/rules/distinctions.ts", () => {
  describe(".getDistinctionEffects()", () => {
    test("Com a Marca da Distinção, soma o bônus de perícia uma vez", () => {
      expect(
        getDistinctionEffects({
          distinctionIds: ["detective-of-tanna-toh", "detective-of-tanna-toh"],
        }).skillBonuses,
      ).toEqual({ insight: 5, investigation: 5 });
    });

    test("Com Evolução Espiritual, soma PV e PM por poder da distinção", () => {
      const effects = getDistinctionEffects({
        distinctionIds: ["high-priest"],
        distinctionPowerIds: [
          "sumo-protecao-divina",
          "sumo-evolucao-espiritual",
          "sumo-bencao-do-patrono",
        ],
      });

      expect(effects.hitPoints).toBe(15);
      expect(effects.mana).toBe(6);
    });

    test("Com poder de distinção não conquistada", () => {
      expect(
        getDistinctionEffects({
          distinctionIds: [],
          distinctionPowerIds: ["sumo-evolucao-espiritual"],
        }),
      ).toEqual({
        skillBonuses: {},
        skillAttributeBonuses: {},
        hitPoints: 0,
        mana: 0,
      });
    });

    test("Com Detectar Anticriação, soma o Carisma nas perícias", () => {
      const effects = getDistinctionEffects({
        distinctionIds: ["reality-guardian"],
        distinctionPowerIds: ["guardiao-detectar-anticriacao"],
        attributes: { charisma: 3 },
      });

      expect(effects.skillAttributeBonuses).toEqual({
        insight: 3,
        perception: 3,
      });
      expect(effects.skillBonuses.fortitude).toBe(5);
    });
  });

  describe(".validateDistinctionPowerOptions()", () => {
    const outer = distinctionPowers["exegeta-circulo-externo"];
    const inner = distinctionPowers["exegeta-circulo-interno"];
    const pick = (id: string, conceptId: string) => ({
      id,
      options: { conceptId },
    });
    const validate = (
      power: (typeof distinctionPowers)[string] | undefined,
      conceptId: string | undefined,
      previousChoices: OwnedPower[] = [],
    ) => validateDistinctionPowerOptions(power, { conceptId }, previousChoices);

    test("Com poder que não pede opções", () => {
      expect(
        validate(distinctionPowers["sumo-protecao-divina"], undefined),
      ).toBeNull();
    });

    test("Com conceito ausente, inválido e válido", () => {
      expect(validate(outer, undefined)).toMatch(/^Escolha/);
      expect(validate(outer, "inexistente")).toMatch(/^Escolha/);
      expect(validate(outer, "life")).toBeNull();
    });

    test("Com conceitos externos repetidos ou não adjacentes", () => {
      const first = [pick(outer!.id, "life")];

      expect(validate(outer, "life", first)).toMatch(/diferentes/);
      expect(validate(outer, "end", first)).toMatch(/adjacente/);
      expect(validate(outer, "ignorance", first)).toBeNull();
      // O círculo é fechado: Começo é adjacente a Vida.
      expect(validate(outer, "beginning", first)).toBeNull();
    });

    test("Com mais de três conceitos externos", () => {
      const three = ["life", "ignorance", "change"].map((conceptId) =>
        pick(outer!.id, conceptId),
      );

      expect(validate(outer, "end", three)).toMatch(/no máximo 3/);
    });

    test("Com conceito interno, exige o externo correspondente", () => {
      const withLife = [pick(outer!.id, "life")];

      expect(validate(inner, "us")).toMatch(/Círculo Externo/);
      expect(validate(inner, "us", withLife)).toBeNull();
      expect(validate(inner, "within", withLife)).toMatch(/Círculo Externo/);
    });
  });

  describe(".getLevelDistinctionId()", () => {
    test("Antes, no nível e depois do nível da escolha", () => {
      const levels = buildLevels(8, {
        6: { distinctionId: "knight-of-light" },
      });

      expect(getLevelDistinctionId(levels, 4)).toBe("");
      expect(getLevelDistinctionId(levels, 5)).toBe("knight-of-light");
      expect(getLevelDistinctionId(levels, 7)).toBe("knight-of-light");
    });
  });

  describe(".getEffectiveDistinctionIds()", () => {
    test("Com e sem distinção escolhida", () => {
      expect(
        getEffectiveDistinctionIds(
          buildLevels(8, { 6: { distinctionId: "knight-of-light" } }),
        ),
      ).toEqual(["knight-of-light"]);
      expect(getEffectiveDistinctionIds(buildLevels(8))).toEqual([]);
    });
  });

  describe(".getDistinctionChoiceIndex()", () => {
    test("Com e sem distinção escolhida", () => {
      expect(
        getDistinctionChoiceIndex(
          buildLevels(8, { 6: { distinctionId: "knight-of-light" } }),
        ),
      ).toBe(5);
      expect(getDistinctionChoiceIndex(buildLevels(8))).toBe(-1);
    });
  });

  describe(".setLevelDistinction()", () => {
    test("Em nível anterior, troca a distinção dos níveis seguintes", () => {
      const next = setLevelDistinction(
        buildLevels(6, { 6: { distinctionId: "jester-of-hyninn" } }),
        4,
        "knight-of-light",
      );

      expect(next.map(({ distinctionId }) => distinctionId)).toEqual([
        undefined,
        undefined,
        undefined,
        undefined,
        "knight-of-light",
        undefined,
      ]);
    });

    test("Com valor vazio, remove a distinção dali em diante", () => {
      const levels = setLevelDistinction(buildLevels(8), 4, "knight-of-light");

      expect(
        getEffectiveDistinctionIds(setLevelDistinction(levels, 4, "")),
      ).toEqual([]);
    });

    test("Ao trocar a distinção, limpa só os poderes da anterior", () => {
      const general: PowerChoice = { type: "general", id: "esquiva" };
      const levels = setLevelDistinction(
        buildLevels(7, {
          6: { power: { type: "distinction", id: "luz-alcunha" } },
          7: { power: general },
        }),
        4,
        "knight-of-light",
      );
      const swapped = setLevelDistinction(levels, 4, "jester-of-hyninn");

      expect(levels[5]!.power?.id).toBe("luz-alcunha");
      expect(swapped[5]!.power).toBeUndefined();
      expect(swapped[6]!.power).toBe(general);
    });
  });
});

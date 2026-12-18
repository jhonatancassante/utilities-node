import { getPowerOptions } from "@/features/character-sheet/lib/power-options.js";
import {
  getDistinctionChoiceIndex,
  getEffectiveDistinctionIds,
  getLevelDistinctionId,
  setLevelDistinction,
} from "@/features/character-sheet/lib/rules/distinctions.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";

const fillers = {
  2: { type: "general", id: "sortudo" },
  3: { type: "general", id: "comandar" },
  4: { type: "general", id: "esquiva" },
};
const buildLevels = (count, extra = {}) =>
  Array.from({ length: count }, (_, index) => {
    const level = index + 1;
    const power = extra[level]?.power || (level < 5 ? fillers[level] : null);

    return {
      classId: "warrior",
      ...(power ? { power } : {}),
      ...(extra[level]?.distinctionId
        ? { distinctionId: extra[level].distinctionId }
        : {}),
    };
  });
const run = (levels) =>
  validateCharacterProgression({
    levels,
    attributes: { strength: 3, constitution: 2, dexterity: 2, charisma: 3 },
  });

describe("features/character-sheet/lib/rules/distinctions.js", () => {
  describe(".getLevelDistinctionId()", () => {
    test("vale do nível da escolha em diante", () => {
      const levels = buildLevels(8, {
        6: { distinctionId: "knight-of-light" },
      });

      expect(getLevelDistinctionId(levels, 4)).toBe("");
      expect(getLevelDistinctionId(levels, 5)).toBe("knight-of-light");
      expect(getLevelDistinctionId(levels, 7)).toBe("knight-of-light");
      expect(getEffectiveDistinctionIds(levels)).toEqual(["knight-of-light"]);
      expect(getDistinctionChoiceIndex(levels)).toBe(5);
      expect(getEffectiveDistinctionIds(buildLevels(8))).toEqual([]);
    });
  });

  describe(".setLevelDistinction()", () => {
    test("escolher num nível anterior troca a distinção dos seguintes", () => {
      const levels = buildLevels(8, {
        7: { distinctionId: "jester-of-hyninn" },
      });
      const next = setLevelDistinction(levels, 4, "knight-of-light");

      expect(next.map((entry) => entry.distinctionId)).toEqual([
        undefined,
        undefined,
        undefined,
        undefined,
        "knight-of-light",
        undefined,
        undefined,
        undefined,
      ]);
      expect(getLevelDistinctionId(next, 7)).toBe("knight-of-light");
    });

    test("limpar a escolha remove a distinção dali em diante", () => {
      const levels = setLevelDistinction(buildLevels(8), 4, "knight-of-light");
      const cleared = setLevelDistinction(levels, 4, "");

      expect(getEffectiveDistinctionIds(cleared)).toEqual([]);
    });

    test("trocar a distinção limpa poderes da distinção anterior", () => {
      const levels = setLevelDistinction(
        buildLevels(7, {
          6: { power: { type: "distinction", id: "luz-alcunha" } },
        }),
        4,
        "knight-of-light",
      );
      const swapped = setLevelDistinction(levels, 4, "jester-of-hyninn");

      expect(levels[5].power?.id).toBe("luz-alcunha");
      expect(swapped[5].power).toBeUndefined();
    });
  });

  describe("distinções por nível", () => {
    test("a validação aceita a distinção e o poder dela a partir do nível", () => {
      const result = run(
        buildLevels(6, {
          5: {
            distinctionId: "tibarite",
            power: { type: "distinction", id: "tibarita-o-preco-do-sucesso" },
          },
        }),
      );

      expect(
        result.errors.filter((error) => /distin|Pré-requisitos/i.test(error)),
      ).toEqual([]);
    });

    test("poder de distinção antes da escolha da distinção é recusado", () => {
      const result = run(
        buildLevels(6, {
          5: {
            power: { type: "distinction", id: "tibarita-o-preco-do-sucesso" },
          },
          6: { distinctionId: "tibarite" },
        }),
      );

      expect(result.valid).toBe(false);
      expect(result.errors.join(" ")).toMatch(/Pré-requisitos/);
    });

    test("não aceita distinção escolhida antes do 5º nível", () => {
      const result = run(buildLevels(4, { 4: { distinctionId: "tibarite" } }));

      expect(result.errors.join(" ")).toMatch(/a partir do 5º nível/);
    });

    test("rejeita distinção desconhecida", () => {
      const result = run(
        buildLevels(5, { 5: { distinctionId: "nao-existe" } }),
      );

      expect(result.errors.join(" ")).toMatch(/distinção inválida/);
    });
  });

  describe(".getPowerOptions()", () => {
    test("a lista de poderes de distinção traz só os da distinção escolhida", () => {
      const options = getPowerOptions({
        type: "distinction",
        classId: "warrior",
        character: { distinctionIds: ["knight-of-light"], powers: [] },
        selectedPowers: { general: [], class: [], distinction: [], gift: [] },
      });

      expect(options.length).toBeGreaterThan(1);
      expect(options.every(({ id }) => id.startsWith("luz-"))).toBe(true);
    });
  });
});

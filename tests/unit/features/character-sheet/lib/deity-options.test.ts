import { getDeityOptions } from "@/features/character-sheet/lib/deity-options.ts";
import { initialDraft } from "@/features/character-sheet/lib/rules/creation-draft.ts";

describe("features/character-sheet/lib/deity-options.ts", () => {
  describe(".getDeityOptions()", () => {
    const isBlocked = (
      deityId: string,
      draft: { classId: string; gender: string },
      classIds = [draft.classId],
    ) =>
      getDeityOptions({
        draft: { ...initialDraft, raceId: "human", ...draft },
        classIds,
      }).find(({ id }) => id === deityId)!.disabled;

    test("Com multiclasse, bloqueia o deus que uma das classes não aceita", () => {
      const cleric = { classId: "cleric", gender: "female" };

      expect(isBlocked("thwor", cleric)).toBe(false);
      expect(isBlocked("thwor", cleric, ["cleric", "druid"])).toBe(true);
    });

    test("Com deus que pede confirmação, deixa escolher para a caixa aparecer", () => {
      const cleric = { classId: "cleric", gender: "female" };

      expect(isBlocked("lena", cleric)).toBe(false);
      expect(isBlocked("lena", { ...cleric, gender: "male" })).toBe(true);
      expect(isBlocked("thwor", { ...cleric, classId: "warrior" })).toBe(false);
    });

    test("Com 'Ocultar deuses menores', mantém o já escolhido", () => {
      const minor = getDeityOptions({ draft: initialDraft, classIds: [] }).find(
        ({ name }) => name.endsWith("(deus menor)"),
      )!;
      const list = (deityId: string) =>
        getDeityOptions({
          draft: { ...initialDraft, deityId },
          classIds: [],
          onlyMajorGods: true,
        }).map(({ id }) => id);

      expect(list("")).toHaveLength(20);
      expect(list(minor.id)).toContain(minor.id);
    });
  });
});

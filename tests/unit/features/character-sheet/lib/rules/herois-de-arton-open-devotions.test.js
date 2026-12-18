import { canChooseDeity } from "@/features/character-sheet/lib/rules/choices.js";
import {
  draftReducer,
  initialDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";

describe("features/character-sheet/lib/rules/choices.js", () => {
  describe(".canChooseDeity()", () => {
    it("libera qualquer divindade independente de raça", () => {
      expect(
        canChooseDeity({ deityId: "khalmyr", raceId: "duende" }).eligible,
      ).toBe(false);
      expect(
        canChooseDeity({
          deityId: "khalmyr",
          raceId: "duende",
          openDevotions: true,
        }).eligible,
      ).toBe(true);
    });

    it("libera qualquer divindade independente de classe", () => {
      const closed = canChooseDeity({
        deityId: "nimb",
        raceId: "human",
        classIds: ["paladin"],
      });
      const open = canChooseDeity({
        deityId: "nimb",
        raceId: "human",
        classIds: ["paladin"],
        openDevotions: true,
      });

      expect(closed.eligible).toBe(false);
      expect(open.eligible).toBe(true);
    });

    it("mantém a exigência de gênero da própria divindade", () => {
      const result = canChooseDeity({
        deityId: "lena",
        raceId: "human",
        gender: "male",
        openDevotions: true,
      });

      expect(result.eligible).toBe(false);
    });
  });

  describe(".validateCharacterCreation()", () => {
    it("o rascunho guarda o switch e a validação o respeita", () => {
      const base = {
        name: "Aventureiro",
        gender: "female",
        raceId: "duende",
        classId: "warrior",
        originId: "acolyte",
        deityId: "khalmyr",
      };
      const closed = validateCharacterCreation(base);
      const open = validateCharacterCreation({ ...base, openDevotions: true });
      const isDevotionError = (error) => /devo|divindade/i.test(error);

      expect(closed.errors.some(isDevotionError)).toBe(true);
      expect(
        open.errors.filter(
          (error) =>
            /não permite|não pode/i.test(error) && isDevotionError(error),
        ),
      ).toEqual([]);

      const draft = draftReducer(
        { ...initialDraft, openDevotions: true },
        { type: "changeRace", raceId: "elf" },
      );

      expect(draft.openDevotions).toBe(true);
    });
  });
});

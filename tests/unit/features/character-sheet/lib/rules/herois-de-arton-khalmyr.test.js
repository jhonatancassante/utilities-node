import {
  assignKhalmyrValue,
  getKhalmyrAvailableValues,
  getKhalmyrRemainingValues,
  KHALMYR_DEFAULT_ASSIGNMENT,
  KHALMYR_EXAMPLE_ASSIGNMENT,
  validateKhalmyrAttributes,
} from "@/features/character-sheet/lib/rules/attributes.js";
import {
  draftReducer,
  initialDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.js";
import { groupErrorsByStep } from "@/features/character-sheet/lib/creation-steps.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";

const sum = (values) => Object.values(values).reduce((a, b) => a + b, 0);

describe("features/character-sheet/lib/rules/attributes.js", () => {
  describe(".validateKhalmyrAttributes()", () => {
    it("aceita só a distribuição 3, 3, 2, 1, 0 e –1", () => {
      expect(validateKhalmyrAttributes(KHALMYR_EXAMPLE_ASSIGNMENT).valid).toBe(
        true,
      );
      expect(sum(KHALMYR_EXAMPLE_ASSIGNMENT)).toBe(8);
      expect(
        validateKhalmyrAttributes({
          ...KHALMYR_EXAMPLE_ASSIGNMENT,
          charisma: 3,
        }).valid,
      ).toBe(false);
      expect(validateKhalmyrAttributes(KHALMYR_DEFAULT_ASSIGNMENT).valid).toBe(
        false,
      );
    });

    it("zera tudo para redistribuir e fecha numa distribuição válida", () => {
      let draft = draftReducer(initialDraft, {
        type: "setAttributeMethod",
        attributeMethod: "khalmyr",
      });
      const names = Object.keys(draft.baseAttributes);
      const values = [3, 3, 2, 1, -1];

      values.forEach((value, index) => {
        draft = draftReducer(draft, {
          type: "assignKhalmyr",
          attribute: names[index],
          value,
        });
      });

      expect(validateKhalmyrAttributes(draft.baseAttributes).valid).toBe(true);
      expect(getKhalmyrRemainingValues(draft.baseAttributes)).toEqual([]);

      draft = draftReducer(draft, { type: "resetKhalmyr" });

      expect(Object.values(draft.baseAttributes)).toEqual([0, 0, 0, 0, 0, 0]);
      expect(validateKhalmyrAttributes(draft.baseAttributes).valid).toBe(false);
    });
  });

  describe(".draftReducer()", () => {
    it("começa com todos os atributos em 0", () => {
      const draft = draftReducer(initialDraft, {
        type: "setAttributeMethod",
        attributeMethod: "khalmyr",
      });

      expect(Object.values(draft.baseAttributes)).toEqual([0, 0, 0, 0, 0, 0]);
    });
  });

  describe(".assignKhalmyrValue()", () => {
    it("atribui qualquer valor disponível, sem trocar com outro atributo", () => {
      let current = { ...KHALMYR_DEFAULT_ASSIGNMENT };

      current = assignKhalmyrValue(current, "strength", 3);
      current = assignKhalmyrValue(current, "dexterity", 3);

      expect(current.strength).toBe(3);
      expect(current.dexterity).toBe(3);
      expect(current.charisma).toBe(0);
      // Só existem dois +3: o terceiro pedido é ignorado.
      expect(assignKhalmyrValue(current, "charisma", 3)).toBe(current);
      // Valores fora do método também.
      expect(assignKhalmyrValue(current, "charisma", 4)).toBe(current);
    });

    it("os valores usados somem das outras opções e voltam ao liberar", () => {
      let current = assignKhalmyrValue(
        assignKhalmyrValue(KHALMYR_DEFAULT_ASSIGNMENT, "strength", 2),
        "wisdom",
        -1,
      );

      expect(getKhalmyrAvailableValues(current, "charisma")).toEqual([3, 1, 0]);
      expect(getKhalmyrAvailableValues(current, "strength")).toEqual([
        3, 2, 1, 0,
      ]);
      expect(getKhalmyrRemainingValues(current)).toEqual([3, 3, 1]);

      current = assignKhalmyrValue(current, "strength", 0);

      expect(getKhalmyrAvailableValues(current, "charisma")).toEqual([
        3, 2, 1, 0,
      ]);
      expect(getKhalmyrRemainingValues(current)).toEqual([3, 3, 2, 1]);
    });
  });

  describe(".validateCharacterCreation()", () => {
    it("valida a criação e manda o erro para a etapa de atributos", () => {
      const base = {
        name: "Aventureiro",
        gender: "female",
        raceId: "human",
        classId: "warrior",
        originId: "acolyte",
        attributeMethod: "khalmyr",
        baseAttributes: { ...KHALMYR_EXAMPLE_ASSIGNMENT },
      };
      const ok = validateCharacterCreation(base);
      const bad = validateCharacterCreation({
        ...base,
        baseAttributes: { ...KHALMYR_EXAMPLE_ASSIGNMENT, wisdom: 3 },
      });

      expect(ok.errors.filter((error) => /khalmyr/i.test(error))).toEqual([]);
      expect(ok.attributeMethod).toBe("khalmyr");
      expect(bad.valid).toBe(false);

      const groups = groupErrorsByStep(bad.errors);

      expect(groups.attributes.some((error) => /khalmyr/i.test(error))).toBe(
        true,
      );
    });
  });
});

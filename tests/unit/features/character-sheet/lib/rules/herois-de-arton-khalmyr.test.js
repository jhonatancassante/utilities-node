import {
  assignKhalmyrValue,
  KHALMYR_DEFAULT_ASSIGNMENT,
  validateKhalmyrAttributes,
} from "@/features/character-sheet/lib/rules/attributes.js";
import {
  draftReducer,
  initialDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.js";
import { groupErrorsByStep } from "@/features/character-sheet/lib/creation-steps.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";

const sum = (values) => Object.values(values).reduce((a, b) => a + b, 0);

describe("Heróis de Arton: atributos variados (Khalmyr)", () => {
  it("aceita só a distribuição 3, 3, 2, 1, 0 e –1", () => {
    expect(validateKhalmyrAttributes(KHALMYR_DEFAULT_ASSIGNMENT).valid).toBe(
      true,
    );
    expect(sum(KHALMYR_DEFAULT_ASSIGNMENT)).toBe(8);
    expect(
      validateKhalmyrAttributes({ ...KHALMYR_DEFAULT_ASSIGNMENT, charisma: 3 })
        .valid,
    ).toBe(false);
  });

  it("troca valores entre atributos mantendo a distribuição válida", () => {
    const swapped = assignKhalmyrValue(
      KHALMYR_DEFAULT_ASSIGNMENT,
      "strength",
      -1,
    );

    expect(swapped.strength).toBe(-1);
    expect(swapped.charisma).toBe(3);
    expect(validateKhalmyrAttributes(swapped).valid).toBe(true);
    expect(assignKhalmyrValue(KHALMYR_DEFAULT_ASSIGNMENT, "strength", 4)).toBe(
      KHALMYR_DEFAULT_ASSIGNMENT,
    );
  });

  it("o rascunho começa válido ao escolher Khalmyr", () => {
    const draft = draftReducer(initialDraft, {
      type: "setAttributeMethod",
      attributeMethod: "khalmyr",
    });
    const changed = draftReducer(draft, {
      type: "assignKhalmyr",
      attribute: "dexterity",
      value: 0,
    });

    expect(validateKhalmyrAttributes(draft.baseAttributes).valid).toBe(true);
    expect(validateKhalmyrAttributes(changed.baseAttributes).valid).toBe(true);
    expect(changed.baseAttributes.dexterity).toBe(0);
  });

  it("valida a criação e manda o erro para a etapa de atributos", () => {
    const base = {
      name: "Aventureiro",
      gender: "female",
      raceId: "human",
      classId: "warrior",
      originId: "acolyte",
      attributeMethod: "khalmyr",
      baseAttributes: { ...KHALMYR_DEFAULT_ASSIGNMENT },
    };
    const ok = validateCharacterCreation(base);
    const bad = validateCharacterCreation({
      ...base,
      baseAttributes: { ...KHALMYR_DEFAULT_ASSIGNMENT, wisdom: 3 },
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

import {
  draftReducer,
  initialDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.js";

describe("features/character-sheet/lib/rules/creation-draft.js", () => {
  describe("initialDraft", () => {
    test("Começa com humano guerreiro acólito, compra de pontos e atributos zerados", () => {
      expect(initialDraft).toMatchObject({
        raceId: "human",
        classId: "warrior",
        originId: "acolyte",
        attributeMethod: "point-buy",
      });
      expect(Object.values(initialDraft.baseAttributes)).toEqual([
        0, 0, 0, 0, 0, 0,
      ]);
    });
  });

  describe(".draftReducer()", () => {
    test("Ação desconhecida devolve o mesmo rascunho", () => {
      expect(draftReducer(initialDraft, { type: "nao-existe" })).toBe(
        initialDraft,
      );
    });

    test("Não altera o rascunho recebido", () => {
      const before = structuredClone(initialDraft);

      draftReducer(initialDraft, { type: "set", key: "name", value: "Ayla" });
      draftReducer(initialDraft, {
        type: "setNested",
        key: "raceSelections",
        field: "x",
        value: 1,
      });

      expect(initialDraft).toEqual(before);
    });

    test("set altera um campo", () => {
      expect(
        draftReducer(initialDraft, { type: "set", key: "name", value: "Ayla" })
          .name,
      ).toBe("Ayla");
    });

    test("setNested altera um campo dentro de um objeto", () => {
      const draft = draftReducer(initialDraft, {
        type: "setNested",
        key: "originSpecialSelections",
        field: "combatPower",
        value: "dodge",
      });

      expect(draft.originSpecialSelections).toEqual({ combatPower: "dodge" });
    });

    test("toggleClassFeatureValue marca e desmarca", () => {
      const marked = draftReducer(initialDraft, {
        type: "toggleClassFeatureValue",
        key: "specialistSkillIds",
        value: "stealth",
      });
      const unmarked = draftReducer(marked, {
        type: "toggleClassFeatureValue",
        key: "specialistSkillIds",
        value: "stealth",
      });

      expect(marked.classFeatureChoices.specialistSkillIds).toEqual([
        "stealth",
      ]);
      expect(unmarked.classFeatureChoices.specialistSkillIds).toEqual([]);
    });

    test("setPrototypeItem completa a lista até 10 itens", () => {
      const draft = draftReducer(initialDraft, {
        type: "setPrototypeItem",
        itemIndex: 2,
        field: "name",
        value: "Ácido",
      });
      const { items } = draft.classFeatureChoices.prototype;

      expect(items).toHaveLength(10);
      expect(items[2]).toEqual({ name: "Ácido", price: "" });
    });

    test("setSpellSelection grava a magia na posição", () => {
      const draft = draftReducer(initialDraft, {
        type: "setSpellSelection",
        key: "knownSpellsByClass",
        classId: "arcanist",
        index: 1,
        value: "luz",
      });

      expect(draft.knownSpellsByClass.arcanist[1]).toBe("luz");
    });

    test("setSchool respeita o limite de 3 escolas e remove ao desmarcar", () => {
      let draft = initialDraft;
      for (const schoolId of [
        "abjuration",
        "divination",
        "evocation",
        "illusion",
      ]) {
        draft = draftReducer(draft, {
          type: "setSchool",
          classId: "arcanist",
          schoolId,
          checked: true,
        });
      }

      expect(draft.selectedSchoolsByClass.arcanist).toEqual([
        "abjuration",
        "divination",
        "evocation",
      ]);

      draft = draftReducer(draft, {
        type: "setSchool",
        classId: "arcanist",
        schoolId: "divination",
        checked: false,
      });

      expect(draft.selectedSchoolsByClass.arcanist).toEqual([
        "abjuration",
        "evocation",
      ]);
    });

    test("toggleSchool usa a classe do rascunho", () => {
      const on = draftReducer(
        { ...initialDraft, classId: "arcanist" },
        { type: "toggleSchool", schoolId: "abjuration" },
      );
      const off = draftReducer(on, {
        type: "toggleSchool",
        schoolId: "abjuration",
      });

      expect(on.selectedSchoolsByClass.arcanist).toEqual(["abjuration"]);
      expect(off.selectedSchoolsByClass.arcanist).toEqual([]);
    });

    test("setRolledResults guarda as rolagens e zera as atribuições", () => {
      const assigned = {
        ...initialDraft,
        attributeRolls: { ...initialDraft.attributeRolls, strength: 2 },
        rolledAttributeAssignments: {
          ...initialDraft.rolledAttributeAssignments,
          strength: "a",
        },
      };
      const draft = draftReducer(assigned, {
        type: "setRolledResults",
        results: [{ id: "a", roll: 2, modifier: 1 }],
      });

      expect(draft.rolledAttributeResults).toHaveLength(1);
      expect(draft.attributeRolls.strength).toBe(0);
      expect(draft.rolledAttributeAssignments.strength).toBe("");
    });

    test("assignRolledAttribute atribui a rolagem e impede repetição", () => {
      const rolled = {
        ...initialDraft,
        rolledAttributeResults: [
          { id: "a", roll: 2, modifier: 1 },
          { id: "b", roll: 3, modifier: 2 },
        ],
      };
      const first = draftReducer(rolled, {
        type: "assignRolledAttribute",
        attribute: "strength",
        resultId: "a",
      });
      const repeated = draftReducer(first, {
        type: "assignRolledAttribute",
        attribute: "dexterity",
        resultId: "a",
      });
      const cleared = draftReducer(first, {
        type: "assignRolledAttribute",
        attribute: "strength",
        resultId: "",
      });

      expect(first.attributeRolls.strength).toBe(2);
      expect(repeated).toBe(first);
      expect(cleared.attributeRolls.strength).toBe(0);
    });

    test("changeArray adiciona, remove uma ocorrência e alterna", () => {
      const added = draftReducer(initialDraft, {
        type: "changeArray",
        key: "originPowers",
        value: "x",
        mode: "add",
      });
      const twice = draftReducer(added, {
        type: "changeArray",
        key: "originPowers",
        value: "x",
        mode: "add",
      });
      const removed = draftReducer(twice, {
        type: "changeArray",
        key: "originPowers",
        value: "x",
        mode: "remove",
      });
      const toggled = draftReducer(removed, {
        type: "changeArray",
        key: "originPowers",
        value: "x",
      });

      expect(twice.originPowers).toEqual(["x", "x"]);
      expect(removed.originPowers).toEqual(["x"]);
      expect(toggled.originPowers).toEqual([]);
    });

    test("changeRace reinicia as escolhas e mantém identidade, classe e atributos", () => {
      const filled = {
        ...initialDraft,
        name: "Ayla",
        gender: "female",
        classId: "arcanist",
        originId: "scholar",
        raceSelections: { generalPower: "dodge" },
        racialSkills: ["stealth"],
        baseAttributes: { ...initialDraft.baseAttributes, strength: 2 },
      };
      const draft = draftReducer(filled, { type: "changeRace", raceId: "elf" });

      expect(draft).toMatchObject({
        raceId: "elf",
        name: "Ayla",
        gender: "female",
        classId: "arcanist",
        originId: "scholar",
        raceSelections: {},
        racialSkills: [],
      });
      expect(draft.baseAttributes.strength).toBe(2);
    });

    test("changeRace para golem limpa a origem", () => {
      expect(
        draftReducer(initialDraft, { type: "changeRace", raceId: "golem" })
          .originId,
      ).toBe("");
    });

    test("changeClass limpa escolhas da classe e devoção", () => {
      const filled = {
        ...initialDraft,
        classSkills: ["fight"],
        deityId: "khalmyr",
        deityPowers: ["x"],
        worshipGood: true,
        raceId: "elf",
      };
      const draft = draftReducer(filled, {
        type: "changeClass",
        classId: "cleric",
      });

      expect(draft).toMatchObject({
        classId: "cleric",
        classSkills: [],
        deityId: "",
        deityPowers: [],
        worshipGood: false,
        raceId: "elf",
      });
    });

    test("changeOrigin limpa perícias, poderes e escolhas da origem", () => {
      const draft = draftReducer(
        {
          ...initialDraft,
          originSkills: ["fight"],
          originPowers: ["x"],
          originSpecialSelections: { combatPower: "y" },
        },
        { type: "changeOrigin", originId: "scholar" },
      );

      expect(draft).toMatchObject({
        originId: "scholar",
        originSkills: [],
        originPowers: [],
        originSpecialSelections: {},
      });
    });

    test("changeDeity limpa poderes concedidos e restrições", () => {
      const draft = draftReducer(
        { ...initialDraft, deityPowers: ["x"], pantheonEnergy: "positive" },
        { type: "changeDeity", deityId: "khalmyr" },
      );

      expect(draft).toMatchObject({
        deityId: "khalmyr",
        deityPowers: [],
        pantheonEnergy: "",
      });
    });

    test("applyStartingEquipment troca só os itens iniciais e mantém os manuais", () => {
      const withItems = {
        ...initialDraft,
        equipment: {
          ...initialDraft.equipment,
          items: [
            { id: "a", source: "starting-equipment" },
            { id: "b", source: "manual" },
          ],
        },
      };
      const draft = draftReducer(withItems, {
        type: "applyStartingEquipment",
        classId: "warrior",
        originId: "acolyte",
        armorId: "leather-armor",
        shieldId: "",
        items: [{ id: "c", source: "starting-equipment" }],
      });

      expect(draft.equipment.items.map(({ id }) => id)).toEqual(["b", "c"]);
      expect(draft.equipment.armorId).toBe("leather-armor");
      expect(draft.equipment.startingEquipment).toEqual({
        classId: "warrior",
        originId: "acolyte",
      });
    });

    test("reset volta ao rascunho inicial", () => {
      expect(
        draftReducer({ ...initialDraft, name: "Ayla" }, { type: "reset" }),
      ).toBe(initialDraft);
    });
  });

  describe(".draftReducer() — Escolhas dependentes de atributos", () => {
    const withSkills = {
      ...initialDraft,
      intelligenceSkills: ["knowledge", "mysticism"],
    };

    test("Mudar a rolagem de um atributo limpa as perícias de Inteligência", () => {
      const draft = draftReducer(
        {
          ...withSkills,
          rolledAttributeResults: [{ id: "a", roll: 3 }],
        },
        {
          type: "assignRolledAttribute",
          attribute: "intelligence",
          resultId: "a",
        },
      );

      expect(draft.intelligenceSkills).toEqual([]);
    });

    test("Trocar os atributos base ou a raça limpa as perícias de Inteligência", () => {
      expect(
        draftReducer(withSkills, {
          type: "set",
          key: "baseAttributes",
          value: { ...initialDraft.baseAttributes, intelligence: 2 },
        }).intelligenceSkills,
      ).toEqual([]);
      expect(
        draftReducer(withSkills, { type: "changeRace", raceId: "elf" })
          .intelligenceSkills,
      ).toEqual([]);
    });

    test("Mudanças que não afetam atributos preservam as perícias", () => {
      expect(
        draftReducer(withSkills, { type: "set", key: "name", value: "Ayla" })
          .intelligenceSkills,
      ).toEqual(["knowledge", "mysticism"]);
    });
  });
});

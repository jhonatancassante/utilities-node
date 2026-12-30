import {
  draftReducer,
  initialDraft,
  newDraft,
  type CharacterDraft,
  type EquipmentEntry,
  type RolledAttribute,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";

describe("features/character-sheet/lib/rules/creation-draft.ts", () => {
  describe(".draftReducer()", () => {
    const withSkills = {
      ...initialDraft,
      intelligenceSkills: ["knowledge", "mysticism"],
    };

    test("Ação desconhecida devolve o mesmo rascunho", () => {
      // @ts-expect-error ação que não existe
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

    test("Set altera um campo", () => {
      expect(
        draftReducer(initialDraft, { type: "set", key: "name", value: "Ayla" })
          .name,
      ).toBe("Ayla");
    });

    test("SetNested altera um campo dentro de um objeto", () => {
      const draft = draftReducer(initialDraft, {
        type: "setNested",
        key: "originSpecialSelections",
        field: "combatPower",
        value: "dodge",
      });

      expect(draft.originSpecialSelections).toEqual({ combatPower: "dodge" });
    });

    test("ToggleClassFeatureValue marca e desmarca", () => {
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

    test("SetPrototypeItem completa a lista até 10 itens", () => {
      const draft = draftReducer(initialDraft, {
        type: "setPrototypeItem",
        itemIndex: 2,
        field: "name",
        value: "Ácido",
      });
      const { items } = draft.classFeatureChoices.prototype!;

      expect(items).toHaveLength(10);
      expect(items![2]).toEqual({ name: "Ácido", price: "" });
    });

    test("SetSpellSelection grava a magia na posição", () => {
      const draft = draftReducer(initialDraft, {
        type: "setSpellSelection",
        key: "knownSpellsByClass",
        classId: "arcanist",
        index: 1,
        value: "luz",
      });

      expect(draft.knownSpellsByClass.arcanist![1]).toBe("luz");
    });

    test("SetSchool respeita o limite de 3 escolas e remove ao desmarcar", () => {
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

    test("ToggleSchool usa a classe do rascunho", () => {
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

    test("SetRolledResults guarda as rolagens e zera as atribuições", () => {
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
        results: [{ id: "a", roll: 2, modifier: 1 } as RolledAttribute],
      });

      expect(draft.rolledAttributeResults).toHaveLength(1);
      expect(draft.attributeRolls.strength).toBe(0);
      expect(draft.rolledAttributeAssignments.strength).toBe("");
    });

    test("AssignRolledAttribute atribui a rolagem e impede repetição", () => {
      const rolled = {
        ...initialDraft,
        rolledAttributeResults: [
          { id: "a", roll: 2, modifier: 1 },
          { id: "b", roll: 3, modifier: 2 },
        ] as RolledAttribute[],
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

    test("ChangeArray adiciona, remove uma ocorrência e alterna", () => {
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

    test("ChangeRace reinicia as escolhas e mantém identidade, classe e atributos", () => {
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

    test("ChangeRace para golem limpa a origem", () => {
      expect(
        draftReducer(initialDraft, { type: "changeRace", raceId: "golem" })
          .originId,
      ).toBe("");
    });

    test("ChangeClass limpa escolhas da classe e devoção", () => {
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

    test("ChangeOrigin limpa perícias, poderes e escolhas da origem", () => {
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

    test("changeDeity limpa poderes concedidos, restrições e o status de deus menor", () => {
      const draft = draftReducer(
        {
          ...initialDraft,
          deityPowers: ["x"],
          pantheonEnergy: "positive",
          divineStatus: 2,
        },
        { type: "changeDeity", deityId: "khalmyr" },
      );

      expect(draft).toMatchObject({
        deityId: "khalmyr",
        deityPowers: [],
        pantheonEnergy: "",
        divineStatus: 0,
      });
    });

    const listIds = ({ equipment }: CharacterDraft) =>
      equipment.items.map(({ id }) => id);

    test("A ficha nova já começa com os itens iniciais", () => {
      expect(newDraft.equipment.armorId).toBe("leather-armor");
      expect(listIds(newDraft)).toContain("handaxe");
      expect(newDraft.equipment.startingEquipment).toMatchObject({
        classId: newDraft.classId,
        originId: newDraft.originId,
      });
    });

    test("Trocar a classe ou a origem troca só os itens iniciais", () => {
      const tent: EquipmentEntry = { type: "item", id: "tent", quantity: 2 };
      const withTent = {
        ...newDraft,
        equipment: {
          ...newDraft.equipment,
          items: [...newDraft.equipment.items, tent],
        },
      };
      const sailor = draftReducer(withTent, {
        type: "changeOrigin",
        originId: "sailor",
      });
      const arcanist = draftReducer(sailor, {
        type: "changeClass",
        classId: "arcanist",
      });

      expect(sailor.equipment.items).toContainEqual(tent);
      expect(listIds(sailor)).toContain("origin-sailor-0");
      expect(arcanist.equipment).toMatchObject({ armorId: "", shieldId: "" });
      expect(listIds(arcanist)).toEqual([
        "tent",
        "backpack",
        "bedroll",
        "traveler-clothes",
        "dagger",
        "origin-sailor-0",
        "rope",
      ]);
      expect(
        listIds(draftReducer(arcanist, { type: "changeRace", raceId: "elf" })),
      ).toEqual(listIds(arcanist).slice(1));
    });

    test("Trocar a origem mantém o que a pessoa vestiu, encantou e escolheu", () => {
      const chosen = draftReducer(newDraft, {
        type: "applyStartingEquipment",
        choices: { class: { simpleWeaponId: "spear" } },
      });
      const { equipment } = draftReducer(
        {
          ...chosen,
          equipment: {
            ...chosen.equipment,
            armorId: "full-plate",
            armorMaterialId: "mithral",
            shieldId: "",
            items: [
              { type: "armor", id: "full-plate", quantity: 1 },
              ...chosen.equipment.items.map((item) =>
                item.id === "spear"
                  ? { ...item, inUse: true, enchantmentIds: ["x"] }
                  : item,
              ),
            ],
          },
        },
        { type: "changeOrigin", originId: "sailor" },
      );

      expect(equipment).toMatchObject({
        armorId: "full-plate",
        armorMaterialId: "mithral",
        shieldId: "",
      });
      expect(equipment.items.find(({ id }) => id === "spear")).toMatchObject({
        inUse: true,
        enchantmentIds: ["x"],
      });
    });

    test("Aceita ficha importada com classe inexistente nos itens iniciais", () => {
      const draft = {
        ...newDraft,
        equipment: {
          ...newDraft.equipment,
          startingEquipment: { classId: "constructor", originId: "gladiator" },
        },
      };

      expect(
        draftReducer(draft, { type: "changeClass", classId: "barbarian" })
          .equipment.startingEquipment?.classId,
      ).toBe("barbarian");
    });

    test("Trocar a armadura inicial tira o material da que saiu", () => {
      const { equipment } = draftReducer(
        {
          ...newDraft,
          equipment: { ...newDraft.equipment, armorMaterialId: "mithral" },
        },
        {
          type: "applyStartingEquipment",
          choices: { class: { armorId: "studded-leather" } },
        },
      );

      expect(equipment).toMatchObject({
        armorId: "studded-leather",
        armorMaterialId: "",
      });
    });

    test("setAgeBracket refaz as escolhas que dependem da faixa etária", () => {
      const draft = draftReducer(
        { ...withSkills, ageComplications: ["x"], agePower: "esquiva" },
        { type: "setAgeBracket", ageBracket: "mature" },
      );

      expect(draft).toMatchObject({
        ageBracket: "mature",
        ageComplications: [],
        agePower: "",
        intelligenceSkills: [],
      });
    });

    test("load completa com o valor padrão os campos ausentes da ficha importada", () => {
      expect(
        draftReducer(
          { ...initialDraft, name: "Antiga", raceId: "elf" },
          { type: "load", draft: { name: "Ayla" } },
        ),
      ).toEqual({ ...initialDraft, name: "Ayla" });
    });

    test("load mantém as perícias de Inteligência, venha ela de onde vier", () => {
      const intelligenceSkills = ["knowledge", "mysticism"];
      const loaded: Partial<CharacterDraft>[] = [
        { baseAttributes: { ...initialDraft.baseAttributes, intelligence: 2 } },
        { raceId: "elf" },
        { flexibleAttributes: ["intelligence"] },
        { ageBracket: "mature" },
        { originSpecialSelections: { attribute: "intelligence" } },
      ];

      for (const draft of loaded) {
        expect(
          draftReducer(initialDraft, {
            type: "load",
            draft: { ...draft, intelligenceSkills },
          }).intelligenceSkills,
        ).toEqual(intelligenceSkills);
      }
    });

    test("Reset volta à ficha nova", () => {
      expect(
        draftReducer({ ...initialDraft, name: "Ayla" }, { type: "reset" }),
      ).toBe(newDraft);
    });

    test("Mudar a rolagem de um atributo limpa as perícias de Inteligência", () => {
      const draft = draftReducer(
        {
          ...withSkills,
          rolledAttributeResults: [{ id: "a", roll: 3 } as RolledAttribute],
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

    test("Tirar o bônus de Inteligência da raça ou da origem limpa as perícias", () => {
      expect(
        draftReducer(
          {
            ...withSkills,
            raceId: "human",
            flexibleAttributes: ["intelligence", "wisdom", "charisma"],
          },
          {
            type: "changeArray",
            key: "flexibleAttributes",
            value: "intelligence",
          },
        ).intelligenceSkills,
      ).toEqual([]);

      const withOrigin = {
        ...withSkills,
        originId: "aspirante-a-heroi",
        originSpecialSelections: { attribute: "intelligence" },
      };
      expect(
        draftReducer(withOrigin, {
          type: "set",
          key: "originSpecialSelections",
          value: { attribute: "wisdom" },
        }).intelligenceSkills,
      ).toEqual([]);
      expect(
        draftReducer(withOrigin, {
          type: "set",
          key: "originSpecialSelections",
          value: { attribute: "intelligence", skill: "crafts" },
        }).intelligenceSkills,
      ).toEqual(["knowledge", "mysticism"]);
    });

    test("Mudanças que não afetam atributos preservam as perícias", () => {
      expect(
        draftReducer(withSkills, { type: "set", key: "name", value: "Ayla" })
          .intelligenceSkills,
      ).toEqual(["knowledge", "mysticism"]);
    });

    test("changeRace mantém a opção de devoções abertas", () => {
      expect(
        draftReducer(
          { ...initialDraft, openDevotions: true },
          { type: "changeRace", raceId: "elf" },
        ).openDevotions,
      ).toBe(true);
    });

    test("assignKhalmyr distribui os valores e resetKhalmyr zera todos", () => {
      let draft = draftReducer(
        {
          ...initialDraft,
          baseAttributes: { ...initialDraft.baseAttributes, strength: 2 },
        },
        { type: "setAttributeMethod", attributeMethod: "khalmyr" },
      );
      const names = Object.keys(draft.baseAttributes) as AttributeId[];

      expect(Object.values(draft.baseAttributes)).toEqual([0, 0, 0, 0, 0, 0]);

      [3, 3, 2, 1, -1].forEach((value, index) => {
        draft = draftReducer(draft, {
          type: "assignKhalmyr",
          attribute: names[index]!,
          value,
        });
      });
      expect(Object.values(draft.baseAttributes)).toEqual([3, 3, 2, 1, -1, 0]);

      draft = draftReducer(draft, { type: "resetKhalmyr" });
      expect(Object.values(draft.baseAttributes)).toEqual([0, 0, 0, 0, 0, 0]);
    });
  });
});

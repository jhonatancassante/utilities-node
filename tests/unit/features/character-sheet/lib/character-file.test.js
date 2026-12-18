import {
  buildCharacterSnapshot,
  CHARACTER_FORMAT,
  getCharacterFileName,
  parseCharacterFile,
  SCHEMA_VERSION,
  serializeCharacter,
  snapshotToState,
  validateSnapshot,
} from "@/features/character-sheet/lib/character-file.js";
import {
  draftReducer,
  initialDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";

function makeState() {
  let draft = draftReducer(initialDraft, {
    type: "set",
    key: "name",
    value: "Jhow",
  });
  draft = draftReducer(draft, { type: "changeClass", classId: "arcanist" });
  draft = draftReducer(draft, {
    type: "applyStartingEquipment",
    classId: "arcanist",
    originId: draft.originId,
    armorId: "",
    shieldId: "",
    items: [
      {
        type: "weapon",
        id: "dagger",
        quantity: 1,
        source: "starting-equipment",
      },
    ],
    choices: { class: { simpleWeaponId: "dagger" }, origin: {} },
  });
  return {
    draft,
    progression: {
      levels: [
        { classId: "arcanist", featureChoices: {} },
        {
          classId: "arcanist",
          power: { type: "general", id: "acuidade-com-arma" },
        },
      ],
      classChoices: { magicPath: "mage" },
    },
    initialMoneyState: { level: 2, value: 500 },
    originMoneyBonus: 10,
  };
}

describe("features/character-sheet/lib/character-file.js", () => {
  describe(".parseCharacterFile()", () => {
    test("snapshot tem formato, versão, origens e resumo", () => {
      const snapshot = buildCharacterSnapshot(makeState());
      expect(snapshot.format).toBe(CHARACTER_FORMAT);
      expect(snapshot.schemaVersion).toBe(SCHEMA_VERSION);
      expect(snapshot.sources).toEqual([
        { id: "livro-base", name: expect.any(String) },
      ]);
      expect(snapshot.summary).toMatchObject({
        name: "Jhow",
        level: 2,
        classId: "arcanist",
      });
    });

    test("lista Ameaças de Arton quando a ficha usa itens e materiais do livro", () => {
      const state = makeState();
      state.draft = {
        ...state.draft,
        equipment: {
          ...state.draft.equipment,
          armorId: "spider-silk-vest",
          items: [
            ...state.draft.equipment.items,
            { type: "item", id: "smoke-bomb", quantity: 1 },
            {
              type: "weapon",
              id: "dagger",
              quantity: 1,
              materialId: "silver",
            },
          ],
        },
      };
      const snapshot = buildCharacterSnapshot(state);

      expect(snapshot.sources.map(({ id }) => id)).toEqual([
        "ameacas-de-arton",
        "livro-base",
      ]);
      expect(validateSnapshot(snapshot).ok).toBe(true);
    });

    test("valida encantos e itens mágicos na ida e volta da ficha", () => {
      const state = makeState();
      state.draft = {
        ...state.draft,
        equipment: {
          ...state.draft.equipment,
          armorId: "leather-armor",
          armorEnchantmentIds: ["defensor", "protetor"],
          items: [
            ...state.draft.equipment.items,
            {
              type: "weapon",
              id: "longsword",
              quantity: 1,
              enchantmentIds: ["formidavel", "flamejante"],
            },
            { type: "item", id: "anel-da-protecao", quantity: 1, inUse: true },
          ],
        },
      };
      const result = parseCharacterFile(serializeCharacter(state));

      expect(result.errors).toEqual([]);
      expect(result.snapshot.draft.equipment.armorEnchantmentIds).toEqual([
        "defensor",
        "protetor",
      ]);

      const invalid = JSON.parse(serializeCharacter(state));
      invalid.draft.equipment.items.at(-2).enchantmentIds = ["nao-existe"];

      expect(
        parseCharacterFile(JSON.stringify(invalid)).errors.join(" "),
      ).toContain("Encanto desconhecido");
    });

    test("ida e volta de um deus menor com dádivas e artefato lista Deuses de Arton", () => {
      const state = makeState();
      state.draft = {
        ...state.draft,
        divineStatus: 2,
        equipment: {
          ...state.draft.equipment,
          items: [
            ...state.draft.equipment.items,
            { type: "item", id: "holy-avenger", quantity: 1, inUse: true },
          ],
        },
      };
      state.progression = {
        ...state.progression,
        levels: [
          state.progression.levels[0],
          {
            classId: "arcanist",
            power: { type: "gift", id: "dadiva-defesa-divina" },
          },
        ],
      };
      const result = parseCharacterFile(serializeCharacter(state));

      expect(result.errors).toEqual([]);
      expect(result.snapshot.sources.map(({ id }) => id)).toContain(
        "deuses-de-arton",
      );
      expect(snapshotToState(result.snapshot).draft.divineStatus).toBe(2);
      expect(
        snapshotToState(result.snapshot).progression.levels[1].power,
      ).toEqual({ type: "gift", id: "dadiva-defesa-divina" });
    });

    test("ida e volta preserva o estado e a validação recalculada", () => {
      const state = makeState();
      const result = parseCharacterFile(serializeCharacter(state));
      expect(result.errors).toEqual([]);
      expect(result.ok).toBe(true);

      const restored = snapshotToState(result.snapshot);
      expect(restored.draft).toEqual({ ...initialDraft, ...state.draft });
      expect(restored.progression).toEqual(state.progression);
      expect(restored.initialMoneyState).toEqual(state.initialMoneyState);
      expect(restored.originMoneyBonus).toBe(10);
      expect(validateCharacterCreation(restored.draft)).toEqual(
        validateCharacterCreation(state.draft),
      );
    });

    test.each([
      ["JSON inválido", "{oi"],
      ["formato errado", JSON.stringify({ format: "outro", schemaVersion: 1 })],
    ])("rejeita %s", (_, text) => {
      expect(parseCharacterFile(text).ok).toBe(false);
    });

    test("rejeita versão mais nova, ausente e inválida", () => {
      const base = buildCharacterSnapshot(makeState());
      expect(
        validateSnapshot({ ...base, schemaVersion: SCHEMA_VERSION + 1 }).ok,
      ).toBe(false);
      expect(validateSnapshot({ ...base, schemaVersion: undefined }).ok).toBe(
        false,
      );
      expect(validateSnapshot({ ...base, schemaVersion: 0 }).ok).toBe(false);
    });

    test("ida e volta de parceiros e montaria lista o livro de origem", () => {
      const state = makeState();
      state.draft = {
        ...state.draft,
        partners: [
          { id: "guardiao", level: "veteran", skills: [], outsideLimit: false },
          { id: "mamute", level: "beginner", skills: [], mounted: true },
        ],
      };
      const result = parseCharacterFile(serializeCharacter(state));

      expect(result.errors).toEqual([]);
      expect(snapshotToState(result.snapshot).draft.partners).toHaveLength(2);
      expect(result.snapshot.sources.map(({ id }) => id)).toContain(
        "ameacas-de-arton",
      );
    });

    test("rejeita parceiro inexistente", () => {
      const base = buildCharacterSnapshot(makeState());
      const copy = JSON.parse(JSON.stringify(base));

      copy.draft.partners = [{ id: "xxx", level: "beginner" }];

      expect(validateSnapshot(copy).ok).toBe(false);
    });

    test("rejeita ids inexistentes", () => {
      const base = buildCharacterSnapshot(makeState());
      const bad = (mutate) => {
        const copy = JSON.parse(JSON.stringify(base));
        mutate(copy);
        return validateSnapshot(copy);
      };
      expect(bad((s) => (s.draft.raceId = "nao-existe")).ok).toBe(false);
      expect(bad((s) => (s.draft.originPowers = ["xxx"])).ok).toBe(false);
      expect(
        bad((s) => (s.draft.knownSpellsByClass = { arcanist: ["xxx"] })).ok,
      ).toBe(false);
      expect(bad((s) => (s.progression.levels[1].power.id = "xxx")).ok).toBe(
        false,
      );
      expect(bad((s) => (s.draft.equipment.items[0].id = "xxx")).ok).toBe(
        false,
      );
      expect(bad((s) => (s.draft.campoNovo = 1)).ok).toBe(false);
      expect(bad((s) => (s.draft.name = 5)).ok).toBe(false);
    });

    test("aceita itens personalizados e linhas de origem (sem catálogo)", () => {
      const state = makeState();
      state.draft.equipment.items.push(
        {
          type: "custom",
          id: "custom-1",
          name: "Corda velha",
          spaces: 1,
          quantity: 1,
        },
        {
          type: "custom",
          id: "origin-acolyte-0",
          name: "Dinheiro — 1d6",
          spaces: null,
          quantity: 1,
          source: "starting-equipment",
        },
      );
      expect(parseCharacterFile(serializeCharacter(state)).ok).toBe(true);

      state.draft.equipment.items.push({
        type: "custom",
        id: "x",
        name: "",
        quantity: 1,
      });
      expect(parseCharacterFile(serializeCharacter(state)).ok).toBe(false);
    });

    test("não repete mensagens de erro iguais", () => {
      const base = buildCharacterSnapshot(makeState());
      base.draft.equipment.items = [
        { type: "xxx", id: "a", quantity: 1 },
        { type: "xxx", id: "b", quantity: 1 },
      ];
      const { errors } = validateSnapshot(base);
      expect(errors).toHaveLength(new Set(errors).size);
    });

    test("nome de arquivo", () => {
      expect(getCharacterFileName("Jhôw da Silva")).toBe(
        "ficha-jhow-da-silva.json",
      );
      expect(getCharacterFileName("")).toBe("ficha-personagem.json");
    });
  });

  describe(".buildCharacterSnapshot()", () => {
    test("chassi do golem lista Ameaças de Arton nas fontes da ficha", () => {
      const base = { ...initialDraft, raceId: "golem" };
      const sources = (raceSelections) =>
        buildCharacterSnapshot({
          draft: { ...base, raceSelections },
        }).sources.map(({ id }) => id);

      expect(sources({ elementalSource: "fire" })).not.toContain(
        "ameacas-de-arton",
      );
      expect(sources({ elementalSource: "fire", chassis: "barro" })).toContain(
        "ameacas-de-arton",
      );
    });
  });

  describe(".buildCharacterSnapshot() — origens regionais do Atlas de Arton", () => {
    function regionalState(originId, selections = {}) {
      let draft = draftReducer(initialDraft, {
        type: "changeOrigin",
        originId,
      });

      draft = draftReducer(draft, {
        type: "setRegionalOriginSelection",
        values: selections,
      });

      return {
        draft,
        progression: {
          levels: [{ classId: "warrior", featureChoices: {} }],
          classChoices: {},
        },
      };
    }

    test("lista o Atlas de Arton nas fontes da ficha", () => {
      const snapshot = buildCharacterSnapshot(regionalState("cria-da-favela"));

      expect(snapshot.sources.map(({ id }) => id)).toContain("atlas-de-arton");
      expect(snapshot.summary.originId).toBe("cria-da-favela");
    });

    test("a ficha com origem regional faz a ida e volta sem erros de catálogo", () => {
      const state = regionalState("cosmopolita", { generalPower: "esquiva" });
      const text = serializeCharacter(state);
      const result = parseCharacterFile(text);
      const restored = snapshotToState(result.snapshot);

      expect(result.errors).toEqual([]);
      expect(restored.draft.originId).toBe("cosmopolita");
      expect(restored.draft.originPowers).toEqual(["cosmopolita", "esquiva"]);
      expect(restored.draft.originSpecialSelections).toEqual({
        generalPower: "esquiva",
      });
    });
  });
});

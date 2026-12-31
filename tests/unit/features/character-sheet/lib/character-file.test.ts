import {
  buildCharacterSnapshot,
  CHARACTER_FORMAT,
  getCharacterFileName,
  parseCharacterFile,
  SCHEMA_VERSION,
  serializeCharacter,
  snapshotToState,
  validateSnapshot,
  MAX_FILE_BYTES,
  type CharacterState,
  type CharacterSnapshot,
  type ImportedSnapshot,
} from "@/features/character-sheet/lib/character-file.ts";
import {
  draftReducer,
  initialDraft,
  type CharacterDraft,
  type EquipmentEntry,
  type OriginSelections,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { distinctions } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.ts";
import { initialVitals } from "@/features/character-sheet/lib/vitals.ts";
import type { ClassChoicesById } from "@/features/character-sheet/lib/rules/progression.ts";
import type { RaceSelections } from "@/features/character-sheet/lib/rules/data/races.ts";

// Snapshot frouxo: os casos abaixo o estragam de propósito.
type LooseSnapshot = {
  draft: Record<string, unknown> & {
    equipment: {
      items: {
        type: string;
        id: string;
        materialId?: string;
        displayName?: unknown;
      }[];
    };
  };
  progression: { levels: { power?: { type: string; id: string } }[] };
};

type OldSnapshot = Pick<ImportedSnapshot, "money" | "progression"> & {
  draft: Partial<CharacterDraft>;
};

function makeState(): CharacterState {
  let draft = draftReducer(initialDraft, {
    type: "set",
    key: "name",
    value: "Jhow",
  });
  draft = draftReducer(draft, { type: "changeClass", classId: "arcanist" });
  draft = draftReducer(draft, {
    type: "applyStartingEquipment",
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
      // Fora do formato (o caminho fica por classe): o arquivo só o repassa.
      classChoices: { magicPath: "mage" } as unknown as ClassChoicesById,
    },
    initialMoneyState: { level: 2, value: 500 },
    originMoneyBonus: 10,
  };
}

function makeRegionalState(
  originId: string,
  selections: OriginSelections = {},
) {
  let draft = draftReducer(initialDraft, { type: "changeOrigin", originId });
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

describe("features/character-sheet/lib/character-file.ts", () => {
  describe(".buildCharacterSnapshot()", () => {
    test("Com uma ficha de 2º nível, traz formato, versão, fontes e resumo", () => {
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

    test("Com itens e materiais de Ameaças de Arton", () => {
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

    test("Com distinção e poder da origem vindos de suplementos", () => {
      const state = makeState();
      const { sources } = buildCharacterSnapshot({
        ...state,
        draft: { ...state.draft, distinctionIds: ["black-hat"] },
      });

      expect(sources.map(({ id }) => id)).toContain(
        distinctions["black-hat"]!.source,
      );
    });

    test("Com chassi de Ameaças de Arton em um golem", () => {
      const base = { ...initialDraft, raceId: "golem" };
      const sources = (raceSelections: RaceSelections) =>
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

    test("Com origem regional do Atlas de Arton", () => {
      const snapshot = buildCharacterSnapshot(
        makeRegionalState("cria-da-favela"),
      );

      expect(snapshot.sources.map(({ id }) => id)).toContain("atlas-de-arton");
      expect(snapshot.summary.originId).toBe("cria-da-favela");
    });
  });

  describe(".parseCharacterFile()", () => {
    test("Com uma ficha exportada, preserva o estado e a validação recalculada", () => {
      const state = makeState();
      const result = parseCharacterFile(serializeCharacter(state));
      expect(result.errors).toEqual([]);
      expect(result.ok).toBe(true);

      const restored = snapshotToState(result.snapshot!);
      expect(restored.draft).toEqual({ ...initialDraft, ...state.draft });
      expect(restored.progression).toEqual(state.progression);
      expect(restored.initialMoneyState).toEqual(state.initialMoneyState);
      expect(restored.originMoneyBonus).toBe(10);
      expect(validateCharacterCreation(restored.draft)).toEqual(
        validateCharacterCreation(state.draft),
      );
    });

    test("Com magias escolhidas fora de ordem, aceita o espaço vazio", () => {
      const state = makeState();
      const draft = draftReducer(state.draft, {
        type: "setSpellSelection",
        key: "knownSpellsByClass",
        classId: "arcanist",
        index: 2,
        value: "armadura-arcana",
      });

      const result = parseCharacterFile(
        serializeCharacter({ ...state, draft }),
      );

      expect(result.errors).toEqual([]);
      expect(result.ok && result.snapshot.draft.knownSpellsByClass).toEqual({
        arcanist: [null, null, "armadura-arcana"],
      });
    });

    test("Com o nome adulterado, recusa o da ficha e ignora o do resumo", () => {
      const snapshot = buildCharacterSnapshot(makeState());
      const inSummary = { ...snapshot, summary: { name: { a: 1 } } };
      const inDraft = { ...snapshot, draft: { ...snapshot.draft, name: {} } };

      expect(
        parseCharacterFile(JSON.stringify(inSummary)).snapshot!.draft.name,
      ).toBe("Jhow");
      expect(parseCharacterFile(JSON.stringify(inDraft)).errors).toEqual([
        "Tipo inválido no campo name.",
      ]);
    });

    test("Com encantos conhecidos e com encanto inexistente", () => {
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
      expect(result.snapshot!.draft.equipment.armorEnchantmentIds).toEqual([
        "defensor",
        "protetor",
      ]);

      const invalid = JSON.parse(serializeCharacter(state));
      invalid.draft.equipment.items.at(-2).enchantmentIds = ["nao-existe"];

      expect(parseCharacterFile(JSON.stringify(invalid)).errors).toEqual([
        'Encanto desconhecido: "nao-existe".',
      ]);
    });

    test("Com um deus menor, dádiva e artefato de Deuses de Arton", () => {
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
          state.progression.levels[0]!,
          {
            classId: "arcanist",
            power: { type: "gift", id: "dadiva-defesa-divina" },
          },
        ],
      };
      const result = parseCharacterFile(serializeCharacter(state));

      expect(result.errors).toEqual([]);
      expect(
        (result.snapshot as CharacterSnapshot).sources.map(({ id }) => id),
      ).toContain("deuses-de-arton");
      expect(snapshotToState(result.snapshot!).draft.divineStatus).toBe(2);
      expect(
        snapshotToState(result.snapshot!).progression.levels[1]!.power,
      ).toEqual({ type: "gift", id: "dadiva-defesa-divina" });
    });

    test("Com parceiro e montaria de Ameaças de Arton", () => {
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
      expect(snapshotToState(result.snapshot!).draft.partners).toHaveLength(2);
      expect(
        (result.snapshot as CharacterSnapshot).sources.map(({ id }) => id),
      ).toContain("ameacas-de-arton");
    });

    test("Com origem regional e suas escolhas extras", () => {
      const state = makeRegionalState("cosmopolita", {
        generalPower: "esquiva",
      });
      const text = serializeCharacter(state);
      const result = parseCharacterFile(text);
      const restored = snapshotToState(result.snapshot!);

      expect(result.errors).toEqual([]);
      expect(restored.draft.originId).toBe("cosmopolita");
      expect(restored.draft.originPowers).toEqual(["cosmopolita", "esquiva"]);
      expect(restored.draft.originSpecialSelections).toEqual({
        generalPower: "esquiva",
      });
    });

    test("Com uma troca de perícia da origem", () => {
      const state = makeState();
      state.draft.originSpecialSelections = {
        skillReplacements: { fight: "will" },
      };
      const result = parseCharacterFile(serializeCharacter(state));

      expect(result.errors).toEqual([]);
      expect(result.snapshot!.draft.originSpecialSelections).toEqual({
        skillReplacements: { fight: "will" },
      });
    });

    test("Com itens personalizados, com e sem nome", () => {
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
      expect(parseCharacterFile(serializeCharacter(state)).errors).toEqual([
        "Item personalizado sem nome.",
      ]);
    });

    test.each([
      ["JSON inválido", "{oi", "O arquivo não é um JSON válido."],
      [
        "formato errado",
        JSON.stringify({ format: "outro", schemaVersion: 1 }),
        "O arquivo não é uma ficha de Tormenta20.",
      ],
      [
        "arquivo acima do tamanho máximo",
        " ".repeat(MAX_FILE_BYTES + 1),
        "Arquivo vazio ou grande demais.",
      ],
      ["conteúdo ausente", undefined, "Arquivo vazio ou grande demais."],
    ])("Com %s", (_, text, error) => {
      expect(parseCharacterFile(text)).toEqual({ ok: false, errors: [error] });
    });

    test("Com regras opcionais de idade e raça aberta, recusa ids desconhecidos", () => {
      const parse = (overrides: Partial<CharacterDraft>) =>
        parseCharacterFile(
          serializeCharacter({
            draft: {
              ...initialDraft,
              name: "Veterana",
              ageBracket: "mature",
              ageComplications: ["gout", "cough"],
              openRaces: true,
              openRaceAttributes: ["strength", "", "wisdom"],
              openDevotions: true,
              attributeMethod: "khalmyr",
              ...overrides,
            },
            progression: { levels: [{ classId: "warrior" }] },
          }),
        ).ok;

      expect(parse({})).toBe(true);
      expect(parse({ ageBracket: "inexistente" })).toBe(false);
      expect(parse({ ageComplications: ["inexistente"] })).toBe(false);
      expect(parse({ agePower: "inexistente" })).toBe(false);
      expect(parse({ openRaceAttributes: ["inexistente"] })).toBe(false);
    });
  });

  describe(".validateSnapshot()", () => {
    test("Com uma ficha de antes das idades e das raças abertas", () => {
      const snapshot: OldSnapshot = buildCharacterSnapshot(makeState());
      delete snapshot.draft.ageBracket;
      delete snapshot.draft.ageComplications;
      delete snapshot.draft.agePower;
      delete snapshot.draft.openRaces;
      delete snapshot.draft.openRaceAttributes;

      const result = validateSnapshot(snapshot);

      expect(result.errors).toEqual([]);
      expect(snapshotToState(result.snapshot!).draft).toEqual(
        makeState().draft,
      );
    });

    test("Com origem vazia, aceita só raça ou idade sem origem", () => {
      const isValid = (overrides: Partial<CharacterDraft>) => {
        const state = makeState();
        return validateSnapshot(
          buildCharacterSnapshot({
            ...state,
            draft: { ...state.draft, originId: "", ...overrides },
          }),
        ).ok;
      };

      expect(isValid({ raceId: "golem" })).toBe(true);
      expect(isValid({ ageBracket: "child" })).toBe(true);
      expect(isValid({})).toBe(false);
    });

    test.each([
      "data:image/png;base64,AAAA",
      "http://exemplo.com/a.png",
      "https://exemplo.com/a.png",
    ])("Com a imagem %s", (imageUrl) => {
      const { draft, ...state } = makeState();

      expect(
        validateSnapshot(
          buildCharacterSnapshot({ ...state, draft: { ...draft, imageUrl } }),
        ).errors,
      ).toEqual([]);
    });

    test("Com o máximo de 500 itens", () => {
      const snapshot = buildCharacterSnapshot(makeState());
      const { equipment } = snapshot.draft;
      equipment.items = Array(500).fill(equipment.items[0]);

      expect(validateSnapshot(snapshot).errors).toEqual([]);
    });

    test("Com Ofício escolhido em mais de uma fonte de perícias", () => {
      const state = makeState();

      expect(
        validateSnapshot(
          buildCharacterSnapshot({
            ...state,
            draft: {
              ...state.draft,
              skillSpecializations: {
                classSkills: ["alchemist"],
                fixedClassSkills: ["armorer"],
              },
            },
          }),
        ).errors,
      ).toEqual([]);
    });

    test("Com versão mais nova, ausente e inválida", () => {
      const base = buildCharacterSnapshot(makeState());
      const errorsOf = (schemaVersion: number | undefined) =>
        validateSnapshot({ ...base, schemaVersion }).errors;

      expect(errorsOf(SCHEMA_VERSION + 1)).toEqual([
        expect.stringContaining("é mais nova que a suportada"),
      ]);
      expect(errorsOf(undefined)).toEqual([
        "O arquivo não informa a versão do formato.",
      ]);
      expect(errorsOf(0)).toEqual(["Versão de formato desconhecida: 0."]);
    });

    test.each<[string, (s: LooseSnapshot) => unknown, string]>([
      [
        "raça inexistente",
        (s) => (s.draft.raceId = "xxx"),
        'Raça desconhecido: "xxx".',
      ],
      [
        "poder de origem inexistente",
        (s) => (s.draft.originPowers = ["xxx"]),
        'Poder desconhecido: "xxx".',
      ],
      [
        "magia inexistente",
        (s) => (s.draft.knownSpellsByClass = { arcanist: ["xxx"] }),
        'Magia desconhecido: "xxx".',
      ],
      [
        "poder de nível inexistente",
        (s) => (s.progression.levels[1]!.power!.id = "xxx"),
        'Nível 2: poder desconhecido: "xxx".',
      ],
      [
        "poder de outra categoria no nível",
        (s) => (s.progression.levels[1]!.power!.type = "tormenta"),
        'Nível 2: poder desconhecido: "acuidade-com-arma".',
      ],
      [
        "item inexistente",
        (s) => (s.draft.equipment.items[0]!.id = "xxx"),
        'Item desconhecido: "xxx".',
      ],
      [
        "item com nome que não é texto",
        (s) => (s.draft.equipment.items[0]!.displayName = { a: 1 }),
        "Item com nome em formato errado.",
      ],
      [
        "parceiro inexistente",
        (s) => (s.draft.partners = [{ id: "xxx", level: "beginner" }]),
        'Parceiro desconhecido: "xxx".',
      ],
      [
        "PV perdidos negativos",
        (s) => (s.draft.vitals = { ...initialVitals, hitPointsLost: -1 }),
        "Tipo inválido no campo vitals.",
      ],
      [
        "experiência negativa",
        (s) => (s.draft.experience = -1),
        "Tipo inválido no campo experience.",
      ],
      [
        "campo desconhecido",
        (s) => (s.draft.campoNovo = 1),
        "Campo desconhecido na ficha: campoNovo.",
      ],
      [
        "campo de tipo errado",
        (s) => (s.draft.name = 5),
        "Tipo inválido no campo name.",
      ],
      [
        "imagem de endereço inseguro",
        (s) => (s.draft.imageUrl = "javascript:alert(1)"),
        "A imagem da ficha tem um endereço inválido.",
      ],
      [
        "nenhum nível",
        (s) => (s.progression.levels = []),
        "O personagem deve ter entre 1 e 20 níveis.",
      ],
      [
        "21 níveis",
        (s) => (s.progression.levels = Array(21).fill({ classId: "arcanist" })),
        "O personagem deve ter entre 1 e 20 níveis.",
      ],
      ...["constructor", "__proto__"].flatMap(
        (type): [string, (s: LooseSnapshot) => unknown, string][] => [
          [
            `item do tipo ${type}`,
            (s) => (s.draft.equipment.items[0]!.type = type),
            `Tipo de item desconhecido: "${type}".`,
          ],
          [
            `poder do tipo ${type} no nível`,
            (s) => (s.progression.levels[1]!.power!.type = type),
            "Nível 2: tipo de poder desconhecido.",
          ],
        ],
      ),
      [
        "número numa escolha da origem",
        (s) => (s.draft.originSpecialSelections = { craftSpecialization: 5 }),
        "Tipo inválido no campo originSpecialSelections.",
      ],
      ...[["a"], [], {}].map(
        (value): [string, (s: LooseSnapshot) => unknown, string] => [
          `${JSON.stringify(value)} numa escolha da origem`,
          (s) =>
            (s.draft.originSpecialSelections = { craftSpecialization: value }),
          "Tipo inválido no campo originSpecialSelections.",
        ],
      ),
      [
        "número numa troca de perícia da origem",
        (s) =>
          (s.draft.originSpecialSelections = {
            skillReplacements: { athletics: 5 },
          }),
        "Tipo inválido no campo originSpecialSelections.",
      ],
      [
        "501 itens no inventário",
        (s) =>
          (s.draft.equipment.items = Array(501).fill(
            s.draft.equipment.items[0],
          )),
        "A lista de itens é inválida ou grande demais.",
      ],
      [
        "material especial inexistente no item",
        (s) => (s.draft.equipment.items[0]!.materialId = "xxx"),
        'Material especial desconhecido: "xxx".',
      ],
    ])("Com %s", (_, mutate, error) => {
      const snapshot = buildCharacterSnapshot(makeState());
      mutate(snapshot as unknown as LooseSnapshot);

      expect(validateSnapshot(snapshot)).toEqual({
        ok: false,
        errors: [error],
      });
    });

    // Aceitos, estes arquivos editados à mão paravam a tela da ficha.
    test.each([
      [
        { partners: [{ id: "adepto", skills: "fight" }] },
        "Tipo inválido no campo partners.",
      ],
      [
        { selectedSchoolsByClass: { druid: "abjuration" } },
        "Tipo inválido no campo selectedSchoolsByClass.",
      ],
      [
        { classFeatureChoices: { companion: { skills: 7 } } },
        "Tipo inválido no campo classFeatureChoices.",
      ],
    ])("Com as escolhas %j no rascunho, recusa", (fields, error) => {
      const { draft, ...snapshot } = buildCharacterSnapshot(makeState());

      expect(
        validateSnapshot({ ...snapshot, draft: { ...draft, ...fields } }),
      ).toEqual({ ok: false, errors: [error] });
    });

    test.each([
      [{ trainerTricks: [null] }, {}, "Nível 1: escolhas inválidas."],
      [{ specialistSkillIds: "fight" }, {}, "Nível 1: escolhas inválidas."],
      [
        {},
        { type: "general", id: "foco-em-arma", options: { weaponId: 7 } },
        "Nível 1: escolhas do poder inválidas.",
      ],
    ])(
      "Com as escolhas %j e o poder %j no nível, recusa",
      (featureChoices, power, error) => {
        const snapshot = buildCharacterSnapshot(makeState());

        expect(
          validateSnapshot({
            ...snapshot,
            progression: {
              levels: [{ classId: "arcanist", featureChoices, power }],
            },
          }),
        ).toEqual({ ok: false, errors: [error] });
      },
    );

    test.each([
      { arcanist: 7 },
      { arcanist: { bloodlineChoices: { spellIds: "sono" } } },
      { bloodlineChoices: { spellIds: "sono" } },
    ])("Com as escolhas de classe %j, recusa", (classChoices) => {
      const { progression, ...snapshot } = buildCharacterSnapshot(makeState());

      expect(
        validateSnapshot({
          ...snapshot,
          progression: { ...progression, classChoices },
        }),
      ).toEqual({
        ok: false,
        errors: ["As escolhas de classe são inválidas."],
      });
    });

    test("Com espaços ainda vazios nas escolhas, aceita", () => {
      const { draft, progression, ...snapshot } =
        buildCharacterSnapshot(makeState());

      expect(
        validateSnapshot({
          ...snapshot,
          draft: {
            ...draft,
            classFeatureChoices: { companion: { type: "beast", skills: null } },
          },
          progression: {
            levels: progression.levels,
            classChoices: { arcanist: { bloodlineChoices: null } },
          },
        }),
      ).toMatchObject({ ok: true });
    });

    test("Com dois itens do mesmo tipo desconhecido, informa o erro uma vez", () => {
      const base = buildCharacterSnapshot(makeState());
      base.draft.equipment.items = [
        { type: "xxx", id: "a", quantity: 1 },
        { type: "xxx", id: "b", quantity: 1 },
      ] as unknown as EquipmentEntry[];
      const { errors } = validateSnapshot(base);
      expect(errors).toEqual(['Tipo de item desconhecido: "xxx".']);
    });
  });

  describe(".snapshotToState()", () => {
    test("Com um arquivo antigo, sem dinheiro nem campos novos", () => {
      // Arquivo antigo: campos hoje obrigatórios podem faltar.
      const snapshot: OldSnapshot = buildCharacterSnapshot(makeState());
      delete snapshot.money;
      delete snapshot.progression.classChoices;
      delete snapshot.draft.ageBracket;

      expect(snapshotToState(snapshot as ImportedSnapshot)).toMatchObject({
        draft: { name: "Jhow", ageBracket: "young" },
        progression: { classChoices: {} },
        initialMoneyState: null,
        originMoneyBonus: 0,
      });
    });
  });

  describe(".getCharacterFileName()", () => {
    test("Com acentos e espaços e sem nome", () => {
      expect(getCharacterFileName("Jhôw da Silva")).toBe(
        "ficha-jhow-da-silva.json",
      );
      expect(getCharacterFileName("")).toBe("ficha-personagem.json");
    });
  });
});

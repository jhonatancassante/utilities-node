import { ageAllowsOrigin } from "@/features/character-sheet/lib/rules/age.ts";
import { raceAllowsOrigin } from "@/features/character-sheet/lib/rules/choices.ts";
import {
  initialDraft,
  type CharacterDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type {
  PowerChoiceType,
  Progression,
} from "@/features/character-sheet/lib/rules/progression.ts";
import { partnerList } from "@/features/character-sheet/lib/rules/data/partners.ts";
import { itemEnchantments } from "@/features/character-sheet/lib/rules/data/enchantments.ts";
import {
  AGE_BRACKETS,
  AGE_COMPLICATIONS,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/ages.ts";
import { divineGifts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import {
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import {
  ammunition,
  armors,
  classes,
  classPowers,
  deities,
  equipmentItems,
  generalPowers,
  grantedPowers,
  magicPowers,
  origins,
  originPowers,
  racePowers,
  races,
  skills,
  spells,
  specialMaterials,
  tormentaPowers,
  weapons,
  getSourceName,
  SOURCE_BASE_BOOK,
} from "@/features/character-sheet/lib/rules/data/index.ts";
import { isPoints, isVitals } from "@/features/character-sheet/lib/vitals.ts";

// Saldo inicial de um nível, com os dados rolados quando houve rolagem.
export type InitialMoneyState = {
  level: number;
  value: number | null;
  dice?: number[];
  // Mudado à mão: subir de nível não o troca pelo da tabela.
  adjusted?: boolean;
};

// O que a tela guarda de uma ficha aberta.
export type CharacterState = {
  draft: CharacterDraft;
  progression: Progression;
  initialMoneyState: InitialMoneyState | null;
  originMoneyBonus: number;
};

// O JSON da ficha, como sai de `buildCharacterSnapshot`.
export type CharacterSnapshot = {
  format: string;
  schemaVersion: number;
  rulesVersion: string;
  exportedAt: string;
  draft: CharacterDraft;
  progression: Progression;
  money: Pick<CharacterState, "initialMoneyState" | "originMoneyBonus">;
  sources: { id: string; name: string }[];
  summary: {
    name: string;
    level: number;
    raceId: string;
    classId: string;
    originId: string;
  };
};

// Ficha importada: `validateSnapshot` não exige o dinheiro nem confere fontes e
// resumo, e o rascunho de versões antigas pode vir sem campos novos.
export type ImportedSnapshot = {
  draft: CharacterDraft;
  progression: Pick<Progression, "levels"> & Partial<Progression>;
  money?: Partial<CharacterSnapshot["money"]>;
};

type RulesContent = Pick<ImportedSnapshot, "draft" | "progression">;

export type SnapshotValidation =
  | { ok: true; snapshot: ImportedSnapshot; errors: [] }
  | { ok: false; snapshot?: undefined; errors: string[] };

// Arquivo de ficha (JSON versionado). É o formato de importar/exportar e o
// conteúdo que será guardado no banco: contém tudo que é preciso para
// reconstruir a ficha, e não apenas valores calculados.
export const CHARACTER_FORMAT = "tormenta20-character";
export const SCHEMA_VERSION = 1;
export const RULES_VERSION = "jogo-do-ano-1.3";
export const MAX_FILE_BYTES = 1024 * 1024;

const MAX_LEVELS = 20;
const MAX_ITEMS = 500;
const MAX_TEXT = 2000;

const BASE_BOOK = SOURCE_BASE_BOOK;

type CatalogEntry = { id: string; source?: string };
type Catalog = readonly CatalogEntry[] | Readonly<Record<string, CatalogEntry>>;

function idSet(collection: Catalog): Set<string> {
  const list: readonly CatalogEntry[] = Array.isArray(collection)
    ? collection
    : Object.values(collection);
  return new Set(list.map((entry) => entry.id).filter(Boolean));
}

function sourceMap(...collections: Catalog[]) {
  const map = new Map<string, string>();
  collections.forEach((collection) => {
    const list: readonly CatalogEntry[] = Array.isArray(collection)
      ? collection
      : Object.values(collection);
    list.forEach((entry) => {
      if (entry?.id) {
        map.set(entry.id, entry.source || BASE_BOOK);
      }
    });
  });
  return map;
}

const raceIds = idSet(races);
const classIds = idSet(classes);
const originIds = idSet(origins);
const deityIds = idSet(deities);
const ageBracketIds = new Set<string>(AGE_BRACKETS.map(({ id }) => id));
const ageComplicationIds = new Set<string>(
  AGE_COMPLICATIONS.map(({ id }) => id),
);
const attributeIds = new Set<string>([
  "",
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
]);
const spellIds = idSet(spells);
const skillIds = new Set([...idSet(skills), "craft"]);

const classPowerList = Object.values(classPowers).flat();
const classPowerIds = new Set(classPowerList.map((power) => power.id));
const POWER_CATALOGS: Record<PowerChoiceType, Set<string>> = {
  general: idSet(generalPowers),
  tormenta: idSet(tormentaPowers),
  race: idSet(racePowers),
  distinction: idSet(distinctionPowers),
  gift: idSet(divineGifts),
  class: classPowerIds,
};
const distinctionIds = idSet(Object.values(distinctions));
const partnerIds = idSet(partnerList);
const allPowerIds = new Set([
  ...POWER_CATALOGS.general,
  ...POWER_CATALOGS.tormenta,
  ...POWER_CATALOGS.race,
  ...POWER_CATALOGS.distinction,
  ...POWER_CATALOGS.gift,
  ...classPowerIds,
  ...idSet(grantedPowers),
  ...idSet(originPowers),
  ...Object.keys(magicPowers),
]);

const INVENTORY_IDS = {
  item: idSet(equipmentItems),
  weapon: idSet(weapons),
  armor: idSet(armors),
  shield: idSet(armors),
  ammunition: idSet(ammunition),
};
const materialIds = idSet(specialMaterials);
const enchantmentIds = idSet(itemEnchantments);

const powerSources = sourceMap(
  generalPowers,
  tormentaPowers,
  racePowers,
  grantedPowers,
  originPowers,
  classPowerList,
  distinctionPowers,
  divineGifts,
);

type ReferenceKind =
  | "race"
  | "class"
  | "origin"
  | "deity"
  | "distinction"
  | "power"
  | "spell"
  | "partner";

// Fonte de cada item do inventário, por tipo (os ids são únicos só por tipo).
const INVENTORY_SOURCES: Record<string, Map<string, string>> = {
  item: sourceMap(equipmentItems),
  weapon: sourceMap(weapons),
  armor: sourceMap(armors),
  shield: sourceMap(armors),
  ammunition: sourceMap(ammunition),
};
const MATERIAL_SOURCES = sourceMap(specialMaterials);
const SOURCE_LOOKUPS: [kind: ReferenceKind, lookup: Map<string, string>][] = [
  ["race", sourceMap(races)],
  ["class", sourceMap(classes)],
  ["origin", sourceMap(origins)],
  ["deity", sourceMap(deities)],
  ["distinction", sourceMap(distinctions)],
  ["power", powerSources],
  ["spell", sourceMap(spells)],
  ["partner", sourceMap(partnerList)],
];

const EMPTY_PROGRESSION: Progression = Object.freeze({
  levels: [],
  classChoices: {},
});

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// Só as chaves próprias: `constructor` e `__proto__` vêm do protótipo.
function hasKey<T extends object>(object: T, key: unknown): key is keyof T {
  return typeof key === "string" && Object.hasOwn(object, key);
}

function sameShape(reference: unknown, value: unknown) {
  if (Array.isArray(reference)) {
    return Array.isArray(value);
  }
  if (isPlainObject(reference)) {
    return isPlainObject(value);
  }
  return typeof reference === typeof value;
}

type Check = (value: unknown) => boolean;

const isText: Check = (value) => typeof value === "string";
const isNumber: Check = (value) => typeof value === "number";
const anyOf =
  (...checks: Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
// Campos ainda vazios chegam como `null`. Os desconhecidos passam: nenhuma regra
// os lê.
const fields =
  (checks: Record<string, Check>): Check =>
  (value) =>
    isPlainObject(value) &&
    Object.entries(value).every(
      ([key, entry]) =>
        entry === null || !hasKey(checks, key) || checks[key]!(entry),
    );
const recordOf =
  (check: Check): Check =>
  (value) =>
    isPlainObject(value) &&
    Object.values(value).every((entry) => entry === null || check(entry));

const isTexts = listOf(isText);
const isTextOrNumber = anyOf(isText, isNumber);
const isTextOrTexts = anyOf(isText, isTexts);

const isCompanion = fields({
  type: isText,
  size: isText,
  weaponType: isText,
  skills: isTexts,
  energy: isText,
  tricks: listOf(fields({ id: isText, option: isText })),
});
const isFeatureChoices = fields({
  specialistSkillIds: isTexts,
  prototype: fields({
    type: isText,
    description: isText,
    items: listOf(fields({ name: isText, price: isTextOrNumber })),
  }),
  explorer: fields({ mode: isText, terrainId: isText }),
  knightPath: isText,
  paladinBlessing: isText,
  companion: isCompanion,
  secondCompanion: isCompanion,
  training: isText,
  trainerTricks: listOf(
    fields({ companion: isTextOrNumber, id: isText, option: isText }),
  ),
});
const isClassChoices = fields({
  magicPath: isText,
  path: isText,
  bloodlineId: isText,
  bloodlineChoices: fields({
    damageType: isText,
    deityId: isText,
    spellId: isText,
    powerId: isText,
    spellIds: isTexts,
    superiorSpellIds: recordOf(isText),
  }),
});
const isPartnerOptions = fields({
  choice: isText,
  partnerId: isText,
  level: isText,
  skills: isTexts,
});

// Formato das escolhas dentro de cada campo do rascunho. Um arquivo editado à mão
// com, por exemplo, um texto no lugar de uma lista faria a tela parar.
const DRAFT_CHECKS: Partial<Record<keyof CharacterDraft, Check>> = {
  vitals: isVitals,
  experience: isPoints,
  attributeRolls: recordOf(isNumber),
  baseAttributes: recordOf(isNumber),
  rolledAttributeAssignments: recordOf(isText),
  rolledAttributeResults: listOf(
    fields({
      id: isText,
      dice: listOf(isNumber),
      roll: isNumber,
      modifier: isNumber,
      rerolls: isNumber,
    }),
  ),
  flexibleAttributes: isTexts,
  raceSelections: fields({
    heritageOptions: fields({ skills: isTexts, weaponIds: isTexts }),
    posthumousMemory: recordOf(isText),
    powerOptions: recordOf(recordOf(isTextOrTexts)),
  }),
  classChoices: isClassChoices,
  classFeatureChoices: isFeatureChoices,
  classSkillGroupSelections: recordOf(isText),
  selectedSchoolsByClass: recordOf(isTexts),
  partners: listOf(isPartnerOptions),
  originPartners: recordOf(isPartnerOptions),
  grantedPartners: recordOf(isPartnerOptions),
  skillSpecializations: recordOf(isTextOrTexts),
};

// Ids de regras citados na ficha, por tipo, usados para listar as origens.
function collectReferencedIds(snapshot: RulesContent) {
  const { draft, progression } = snapshot;
  const powers = [
    ...(draft.originPowers || []),
    ...(draft.deityPowers || []),
    draft.versatilityPower,
    draft.deformityPower,
    draft.agePower,
    draft.fundamentalistPowerId,
    draft.raceSelections?.generalPower,
    draft.originSpecialSelections?.combatPower,
    draft.originSpecialSelections?.tormentaPower,
    draft.originSpecialSelections?.gameMasterPower,
    ...progression.levels.map((level) => level.power?.id),
  ].filter(Boolean) as string[];

  return {
    race: [draft.raceId],
    class: [draft.classId, ...progression.levels.map((l) => l.classId)],
    origin: [draft.originId].filter(Boolean),
    deity: [draft.deityId].filter(Boolean),
    distinction: [
      ...(draft.distinctionIds || []),
      ...progression.levels.map((level) => level.distinctionId),
    ].filter(Boolean) as string[],
    power: powers,
    partner: (Array.isArray(draft.partners) ? draft.partners : [])
      .map((entry) => entry?.id)
      .filter(Boolean),
    spell: Object.values(draft.knownSpellsByClass || {})
      .flat()
      .filter((id) => typeof id === "string"),
    // Armadura, escudo, itens do inventário e materiais especiais.
    inventory: [
      ["armor", draft.equipment?.armorId],
      ["shield", draft.equipment?.shieldId],
      ...(draft.equipment?.items || []).map((entry) => [
        entry?.type,
        entry?.id,
      ]),
    ].filter(([type, id]) => INVENTORY_SOURCES[type!] && id) as [
      type: string,
      id: string,
    ][],
    materials: [
      draft.equipment?.armorMaterialId,
      draft.equipment?.shieldMaterialId,
      ...(draft.equipment?.items || []).map((entry) => entry?.materialId),
    ].filter(Boolean) as string[],
  };
}

// Lista as fontes (livros) das regras usadas, para que a ficha diga de onde
// cada regra veio (Livro Base e suplementos).
export function listSnapshotSources(snapshot: RulesContent) {
  const referenced = collectReferencedIds(snapshot);
  const found = new Set<string>();

  SOURCE_LOOKUPS.forEach(([kind, lookup]) => {
    referenced[kind].forEach((id) => {
      found.add(lookup.get(id) || BASE_BOOK);
    });
  });
  referenced.inventory.forEach(([type, id]) => {
    found.add(INVENTORY_SOURCES[type]!.get(id) || BASE_BOOK);
  });
  referenced.materials.forEach((id) => {
    found.add(MATERIAL_SOURCES.get(id) || BASE_BOOK);
  });
  // Escolhas de suplemento em raças do Livro Base (chassi, tamanho e fonte de
  // energia do golem desperto).
  const { draft } = snapshot;
  const variants = races[draft.raceId]?.variants;
  const selections = draft.raceSelections || {};

  if (
    variants &&
    ["chassis", "golemSize", "energySource"].some((key) => selections[key])
  ) {
    found.add(variants.source);
  }
  found.add(BASE_BOOK);

  return [...found].sort().map((id) => ({ id, name: getSourceName(id) }));
}

function summarize(snapshot: RulesContent) {
  const { draft, progression } = snapshot;
  return {
    name: draft.name,
    level: Math.max(progression.levels.length, 1),
    raceId: draft.raceId,
    classId: draft.classId,
    originId: draft.originId,
  };
}

export type SnapshotInput = Pick<CharacterState, "draft"> &
  Partial<Omit<CharacterState, "draft" | "progression">> & {
    progression?: Partial<Progression>;
  };

// Monta o snapshot (objeto serializável) a partir do estado da ficha.
export function buildCharacterSnapshot({
  draft,
  progression = EMPTY_PROGRESSION,
  initialMoneyState = null,
  originMoneyBonus = 0,
}: SnapshotInput): CharacterSnapshot {
  const snapshot = {
    format: CHARACTER_FORMAT,
    schemaVersion: SCHEMA_VERSION,
    rulesVersion: RULES_VERSION,
    exportedAt: new Date().toISOString(),
    draft: JSON.parse(JSON.stringify(draft)),
    progression: JSON.parse(
      JSON.stringify({
        levels: progression.levels ?? [],
        classChoices: progression.classChoices ?? {},
      }),
    ),
    money: JSON.parse(JSON.stringify({ initialMoneyState, originMoneyBonus })),
  };

  return {
    ...snapshot,
    sources: listSnapshotSources(snapshot),
    summary: summarize(snapshot),
  };
}

export function serializeCharacter(state: SnapshotInput) {
  return JSON.stringify(buildCharacterSnapshot(state), null, 2);
}

function checkId(
  errors: string[],
  set: ReadonlySet<string>,
  id: unknown,
  label: string,
  { allowEmpty = false } = {},
) {
  if (allowEmpty && (id === "" || id === undefined || id === null)) {
    return;
  }
  if (typeof id !== "string" || !set.has(id)) {
    errors.push(`${label} desconhecido: ${JSON.stringify(id)}.`);
  }
}

function checkIdList(
  errors: string[],
  set: ReadonlySet<string>,
  list: unknown,
  label: string,
) {
  if (!Array.isArray(list)) {
    errors.push(`${label} deve ser uma lista.`);
    return;
  }
  list.forEach((id) => checkId(errors, set, id, label));
}

function validateDraft(draft: unknown, errors: string[]) {
  if (!isPlainObject(draft)) {
    errors.push("O campo draft é obrigatório.");
    return;
  }

  Object.keys(draft).forEach((key) => {
    if (!hasKey(initialDraft, key)) {
      errors.push(`Campo desconhecido na ficha: ${key}.`);
    } else if (
      !sameShape(initialDraft[key], draft[key]) ||
      DRAFT_CHECKS[key]?.(draft[key]) === false
    ) {
      errors.push(`Tipo inválido no campo ${key}.`);
    }
  });
  if (errors.length) {
    return;
  }
  // Daqui em diante cada campo presente tem a forma do rascunho inicial.

  ["name", "gender", "imageUrl"].forEach((key) => {
    if (typeof draft[key] === "string" && draft[key].length > MAX_TEXT) {
      errors.push(`O campo ${key} é longo demais.`);
    }
  });
  if (
    draft.imageUrl &&
    !/^(data:image\/|https?:\/\/)/.test(draft.imageUrl as string)
  ) {
    errors.push("A imagem da ficha tem um endereço inválido.");
  }

  checkId(errors, raceIds, draft.raceId, "Raça");
  checkId(errors, classIds, draft.classId, "Classe");
  // Golens e algumas faixas etárias não têm origem.
  checkId(errors, originIds, draft.originId, "Origem", {
    allowEmpty: !(
      raceAllowsOrigin(draft.raceId as string) &&
      ageAllowsOrigin(draft.ageBracket as string)
    ),
  });
  checkId(errors, deityIds, draft.deityId, "Divindade", { allowEmpty: true });
  // Fichas antigas não têm estes campos: `snapshotToState` põe o valor inicial.
  if (draft.ageBracket !== undefined) {
    checkId(errors, ageBracketIds, draft.ageBracket, "Faixa etária");
  }
  if (draft.ageComplications !== undefined) {
    checkIdList(
      errors,
      ageComplicationIds,
      draft.ageComplications,
      "Complicação de idade",
    );
  }
  if (draft.openRaceAttributes !== undefined) {
    checkIdList(
      errors,
      attributeIds,
      draft.openRaceAttributes,
      "Atributo dos modificadores raciais abertos",
    );
  }
  // As escolhas da origem são textos; `skillReplacements` guarda um por perícia.
  const { skillReplacements = {}, ...originChoices } = isPlainObject(
    draft.originSpecialSelections,
  )
    ? draft.originSpecialSelections
    : {};
  if (
    !isPlainObject(skillReplacements) ||
    [...Object.values(originChoices), ...Object.values(skillReplacements)].some(
      (value) => typeof value !== "string",
    )
  ) {
    errors.push("Tipo inválido no campo originSpecialSelections.");
  }
  if (draft.partners !== undefined) {
    checkIdList(
      errors,
      partnerIds,
      (draft.partners as { id?: unknown }[]).map(({ id }) => id),
      "Parceiro",
    );
  }
  if (draft.distinctionIds !== undefined) {
    checkIdList(errors, distinctionIds, draft.distinctionIds, "Distinção");
  }

  [
    "racialSkills",
    "classSkills",
    "intelligenceSkills",
    "originSkills",
    "versatilitySkills",
    "deformitySkills",
  ].forEach((key) => checkIdList(errors, skillIds, draft[key], "Perícia"));

  ["originPowers", "deityPowers"].forEach((key) =>
    checkIdList(errors, allPowerIds, draft[key], "Poder"),
  );
  ["versatilityPower", "deformityPower", "agePower"].forEach((key) =>
    checkId(errors, allPowerIds, draft[key], "Poder", { allowEmpty: true }),
  );

  Object.keys(draft.selectedSchoolsByClass || {}).forEach((id) =>
    checkId(errors, classIds, id, "Classe"),
  );
  Object.entries(draft.knownSpellsByClass || {}).forEach(([classId, list]) => {
    checkId(errors, classIds, classId, "Classe");
    // As magias podem ser escolhidas fora de ordem: o espaço vazio vira `null` no JSON.
    checkIdList(
      errors,
      spellIds,
      Array.isArray(list)
        ? list.filter((id) => id !== null && id !== "")
        : list,
      "Magia",
    );
  });

  validateEquipment(draft.equipment, errors);
}

function validateEquipment(equipment: unknown, errors: string[]) {
  if (!isPlainObject(equipment)) {
    errors.push("O equipamento é inválido.");
    return;
  }
  if (!Array.isArray(equipment.items) || equipment.items.length > MAX_ITEMS) {
    errors.push("A lista de itens é inválida ou grande demais.");
    return;
  }

  checkId(errors, INVENTORY_IDS.armor, equipment.armorId, "Armadura", {
    allowEmpty: true,
  });
  checkId(errors, INVENTORY_IDS.armor, equipment.shieldId, "Escudo", {
    allowEmpty: true,
  });

  for (const [key, label] of [
    ["armorEnchantmentIds", "Encanto da armadura"],
    ["shieldEnchantmentIds", "Encanto do escudo"],
  ] as const) {
    if (equipment[key] !== undefined) {
      checkIdList(errors, enchantmentIds, equipment[key], label);
    }
  }

  equipment.items.forEach((entry) => {
    if (!isPlainObject(entry)) {
      errors.push("Item de inventário inválido.");
      return;
    }
    if (entry.enchantmentIds !== undefined) {
      checkIdList(errors, enchantmentIds, entry.enchantmentIds, "Encanto");
    }
    // Itens personalizados e linhas da origem (ids "origin-...") não estão em
    // catálogo: o que importa é o nome e os espaços.
    if (entry.type === "custom") {
      if (typeof entry.name !== "string" || !entry.name.trim()) {
        errors.push("Item personalizado sem nome.");
      } else if (entry.name.length > MAX_TEXT) {
        errors.push("Item personalizado com nome longo demais.");
      }
      return;
    }
    if (!hasKey(INVENTORY_IDS, entry.type)) {
      errors.push(`Tipo de item desconhecido: ${JSON.stringify(entry.type)}.`);
      return;
    }
    checkId(errors, INVENTORY_IDS[entry.type], entry.id, "Item");
    if (entry.displayName && typeof entry.displayName !== "string") {
      errors.push("Item com nome em formato errado.");
    }
    if (entry.materialId) {
      checkId(errors, materialIds, entry.materialId, "Material especial");
    }
  });
}

// Nível de um arquivo importado, antes de conferir os ids.
type ImportedLevel = {
  classId?: unknown;
  featureChoices?: unknown;
  distinctionId?: unknown;
  power?: { type?: unknown; id?: unknown; options?: unknown };
};

function validateProgression(progression: unknown, errors: string[]) {
  if (!isPlainObject(progression) || !Array.isArray(progression.levels)) {
    errors.push("A evolução do personagem é inválida.");
    return;
  }
  if (progression.levels.length < 1 || progression.levels.length > MAX_LEVELS) {
    errors.push(`O personagem deve ter entre 1 e ${MAX_LEVELS} níveis.`);
    return;
  }
  // Por classe ou, em fichas de uma classe só, com as escolhas soltas.
  if (
    !recordOf(anyOf(isText, isClassChoices))(progression.classChoices ?? {}) ||
    !isClassChoices(progression.classChoices ?? {})
  ) {
    errors.push("As escolhas de classe são inválidas.");
  }

  progression.levels.forEach((level: ImportedLevel, index) => {
    const label = `Nível ${index + 1}`;
    if (!isPlainObject(level)) {
      errors.push(`${label} inválido.`);
      return;
    }
    checkId(errors, classIds, level.classId, `${label}: classe`);
    if (
      level.featureChoices !== undefined &&
      !isFeatureChoices(level.featureChoices)
    ) {
      errors.push(`${label}: escolhas inválidas.`);
    }
    if (level.distinctionId) {
      checkId(
        errors,
        distinctionIds,
        level.distinctionId,
        `${label}: distinção`,
      );
    }
    if (!recordOf(isTextOrTexts)(level.power?.options ?? {})) {
      errors.push(`${label}: escolhas do poder inválidas.`);
    }
    if (level.power && level.power.id) {
      if (!hasKey(POWER_CATALOGS, level.power.type)) {
        errors.push(`${label}: tipo de poder desconhecido.`);
      } else {
        checkId(
          errors,
          POWER_CATALOGS[level.power.type],
          level.power.id,
          `${label}: poder`,
        );
      }
    }
  });
}

// Valida um objeto já lido do JSON. Recusa versão desconhecida e ids que não
// existem no catálogo.
export function validateSnapshot(snapshot: unknown): SnapshotValidation {
  const errors: string[] = [];

  if (!isPlainObject(snapshot) || snapshot.format !== CHARACTER_FORMAT) {
    return { ok: false, errors: ["O arquivo não é uma ficha de Tormenta20."] };
  }
  if (!Number.isInteger(snapshot.schemaVersion)) {
    return {
      ok: false,
      errors: ["O arquivo não informa a versão do formato."],
    };
  }
  if ((snapshot.schemaVersion as number) > SCHEMA_VERSION) {
    return {
      ok: false,
      errors: [
        `Versão ${snapshot.schemaVersion} do formato é mais nova que a suportada (${SCHEMA_VERSION}). Atualize o site.`,
      ],
    };
  }
  if ((snapshot.schemaVersion as number) < 1) {
    return {
      ok: false,
      errors: [`Versão de formato desconhecida: ${snapshot.schemaVersion}.`],
    };
  }

  validateDraft(snapshot.draft, errors);
  validateProgression(snapshot.progression, errors);

  if (snapshot.money !== undefined && !isPlainObject(snapshot.money)) {
    errors.push("O dinheiro inicial é inválido.");
  }

  if (errors.length) {
    return { ok: false, errors: [...new Set(errors)] };
  }
  // Conferido acima, campo a campo.
  return {
    ok: true,
    snapshot: snapshot as ImportedSnapshot,
    errors: [],
  };
}

// Lê o texto de um arquivo de ficha e valida.
export function parseCharacterFile(text: unknown): SnapshotValidation {
  if (typeof text !== "string" || text.length > MAX_FILE_BYTES) {
    return { ok: false, errors: ["Arquivo vazio ou grande demais."] };
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, errors: ["O arquivo não é um JSON válido."] };
  }

  return validateSnapshot(data);
}

// Converte um snapshot válido no estado usado pela tela.
export function snapshotToState(snapshot: ImportedSnapshot): CharacterState {
  const money = snapshot.money ?? {};
  return {
    draft: { ...initialDraft, ...snapshot.draft },
    progression: {
      levels: snapshot.progression.levels,
      classChoices: snapshot.progression.classChoices ?? {},
    },
    initialMoneyState: money.initialMoneyState ?? null,
    originMoneyBonus: Number(money.originMoneyBonus) || 0,
  };
}

// `ending`: o fim do nome, com a extensão.
export function getCharacterFileName(name: string, ending = ".json") {
  const slug = String(name || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `ficha-${slug || "personagem"}${ending}`;
}

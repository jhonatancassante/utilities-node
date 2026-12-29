import { ageAllowsOrigin } from "@/features/character-sheet/lib/rules/age.js";
import { raceAllowsOrigin } from "@/features/character-sheet/lib/rules/choices.js";
import { initialDraft } from "@/features/character-sheet/lib/rules/creation-draft.js";
import { partnerList } from "@/features/character-sheet/lib/rules/data/partners.js";
import { itemEnchantments } from "@/features/character-sheet/lib/rules/data/enchantments.js";
import {
  AGE_BRACKETS,
  AGE_COMPLICATIONS,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/ages.js";
import { divineGifts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.js";
import {
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js";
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
} from "@/features/character-sheet/lib/rules/data/index.js";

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

function idSet(collection) {
  const list = Array.isArray(collection)
    ? collection
    : Object.values(collection);
  return new Set(list.map((entry) => entry.id).filter(Boolean));
}

function sourceMap(...collections) {
  const map = new Map();
  collections.forEach((collection) => {
    const list = Array.isArray(collection)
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
const ageBracketIds = new Set(AGE_BRACKETS.map(({ id }) => id));
const ageComplicationIds = new Set(AGE_COMPLICATIONS.map(({ id }) => id));
const attributeIds = new Set([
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
const POWER_CATALOGS = {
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
// Fonte de cada item do inventário, por tipo (os ids são únicos só por tipo).
const INVENTORY_SOURCES = {
  item: sourceMap(equipmentItems),
  weapon: sourceMap(weapons),
  armor: sourceMap(armors),
  shield: sourceMap(armors),
  ammunition: sourceMap(ammunition),
};
const MATERIAL_SOURCES = sourceMap(specialMaterials);
const SOURCE_LOOKUPS = [
  ["race", sourceMap(races)],
  ["class", sourceMap(classes)],
  ["origin", sourceMap(origins)],
  ["deity", sourceMap(deities)],
  ["distinction", sourceMap(distinctions)],
  ["power", powerSources],
  ["spell", sourceMap(spells)],
  ["partner", sourceMap(partnerList)],
];

const EMPTY_PROGRESSION = Object.freeze({ levels: [], classChoices: {} });

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sameShape(reference, value) {
  if (Array.isArray(reference)) {
    return Array.isArray(value);
  }
  if (isPlainObject(reference)) {
    return isPlainObject(value);
  }
  return typeof reference === typeof value;
}

// Ids de regras citados na ficha, por tipo, usados para listar as origens.
function collectReferencedIds(snapshot) {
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
  ].filter(Boolean);

  return {
    race: [draft.raceId],
    class: [draft.classId, ...progression.levels.map((l) => l.classId)],
    origin: [draft.originId].filter(Boolean),
    deity: [draft.deityId].filter(Boolean),
    distinction: [
      ...(draft.distinctionIds || []),
      ...progression.levels.map((level) => level.distinctionId),
    ].filter(Boolean),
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
    ].filter(([type, id]) => INVENTORY_SOURCES[type] && id),
    materials: [
      draft.equipment?.armorMaterialId,
      draft.equipment?.shieldMaterialId,
      ...(draft.equipment?.items || []).map((entry) => entry?.materialId),
    ].filter(Boolean),
  };
}

// Lista as fontes (livros) das regras usadas, para que a ficha diga de onde
// cada regra veio (Livro Base e suplementos).
export function listSnapshotSources(snapshot) {
  const referenced = collectReferencedIds(snapshot);
  const found = new Set();

  SOURCE_LOOKUPS.forEach(([kind, lookup]) => {
    referenced[kind].forEach((id) => {
      found.add(lookup.get(id) || BASE_BOOK);
    });
  });
  referenced.inventory.forEach(([type, id]) => {
    found.add(INVENTORY_SOURCES[type].get(id) || BASE_BOOK);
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

function summarize(snapshot) {
  const { draft, progression } = snapshot;
  return {
    name: draft.name,
    level: Math.max(progression.levels.length, 1),
    raceId: draft.raceId,
    classId: draft.classId,
    originId: draft.originId,
  };
}

/**
 * Monta o snapshot (objeto serializável) a partir do estado da ficha.
 *
 * @param {object} state
 * @param {object} state.draft Rascunho da ficha.
 * @param {{levels: object[], classChoices: object}} [state.progression]
 * @param {object|null} [state.initialMoneyState]
 * @param {number} [state.originMoneyBonus]
 */
export function buildCharacterSnapshot({
  draft,
  progression = EMPTY_PROGRESSION,
  initialMoneyState = null,
  originMoneyBonus = 0,
}) {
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

export function serializeCharacter(state) {
  return JSON.stringify(buildCharacterSnapshot(state), null, 2);
}

function checkId(errors, set, id, label, { allowEmpty = false } = {}) {
  if (allowEmpty && (id === "" || id === undefined || id === null)) {
    return;
  }
  if (typeof id !== "string" || !set.has(id)) {
    errors.push(`${label} desconhecido: ${JSON.stringify(id)}.`);
  }
}

function checkIdList(errors, set, list, label) {
  if (!Array.isArray(list)) {
    errors.push(`${label} deve ser uma lista.`);
    return;
  }
  list.forEach((id) => checkId(errors, set, id, label));
}

function validateDraft(draft, errors) {
  if (!isPlainObject(draft)) {
    errors.push("O campo draft é obrigatório.");
    return;
  }

  Object.keys(draft).forEach((key) => {
    if (!(key in initialDraft)) {
      errors.push(`Campo desconhecido na ficha: ${key}.`);
    } else if (!sameShape(initialDraft[key], draft[key])) {
      errors.push(`Tipo inválido no campo ${key}.`);
    }
  });
  if (errors.length) {
    return;
  }

  ["name", "gender", "imageUrl"].forEach((key) => {
    if (typeof draft[key] === "string" && draft[key].length > MAX_TEXT) {
      errors.push(`O campo ${key} é longo demais.`);
    }
  });
  if (draft.imageUrl && !/^(data:image\/|https?:\/\/)/.test(draft.imageUrl)) {
    errors.push("A imagem da ficha tem um endereço inválido.");
  }

  checkId(errors, raceIds, draft.raceId, "Raça");
  checkId(errors, classIds, draft.classId, "Classe");
  // Golens e algumas faixas etárias não têm origem.
  checkId(errors, originIds, draft.originId, "Origem", {
    allowEmpty: !(
      raceAllowsOrigin(draft.raceId) && ageAllowsOrigin(draft.ageBracket)
    ),
  });
  checkId(errors, deityIds, draft.deityId, "Divindade", { allowEmpty: true });
  checkId(errors, ageBracketIds, draft.ageBracket, "Faixa etária");
  checkIdList(
    errors,
    ageComplicationIds,
    draft.ageComplications,
    "Complicação de idade",
  );
  checkIdList(
    errors,
    attributeIds,
    draft.openRaceAttributes,
    "Atributo dos modificadores raciais abertos",
  );
  if (draft.partners !== undefined) {
    if (!Array.isArray(draft.partners)) {
      errors.push("Parceiros: lista inválida.");
    } else {
      checkIdList(
        errors,
        partnerIds,
        draft.partners.map((entry) => entry?.id),
        "Parceiro",
      );
    }
  }
  ["originPartners", "grantedPartners"].forEach((key) => {
    if (
      draft[key] !== undefined &&
      (draft[key] === null ||
        typeof draft[key] !== "object" ||
        Array.isArray(draft[key]))
    ) {
      errors.push(`Parceiros (${key}): formato inválido.`);
    }
  });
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
    checkIdList(errors, spellIds, list, "Magia");
  });

  validateEquipment(draft.equipment, errors);
}

function validateEquipment(equipment, errors) {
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
  ]) {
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
    const catalog = INVENTORY_IDS[entry.type];
    if (!catalog) {
      errors.push(`Tipo de item desconhecido: ${JSON.stringify(entry.type)}.`);
      return;
    }
    checkId(errors, catalog, entry.id, "Item");
    if (entry.materialId) {
      checkId(errors, materialIds, entry.materialId, "Material especial");
    }
  });
}

function validateProgression(progression, errors) {
  if (!isPlainObject(progression) || !Array.isArray(progression.levels)) {
    errors.push("A evolução do personagem é inválida.");
    return;
  }
  if (progression.levels.length < 1 || progression.levels.length > MAX_LEVELS) {
    errors.push(`O personagem deve ter entre 1 e ${MAX_LEVELS} níveis.`);
    return;
  }
  if (!isPlainObject(progression.classChoices ?? {})) {
    errors.push("As escolhas de classe são inválidas.");
  }

  progression.levels.forEach((level, index) => {
    const label = `Nível ${index + 1}`;
    if (!isPlainObject(level)) {
      errors.push(`${label} inválido.`);
      return;
    }
    checkId(errors, classIds, level.classId, `${label}: classe`);
    if (
      level.featureChoices !== undefined &&
      !isPlainObject(level.featureChoices)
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
    if (level.power && level.power.id) {
      const catalog = POWER_CATALOGS[level.power.type];
      if (!catalog) {
        errors.push(`${label}: tipo de poder desconhecido.`);
      } else {
        checkId(errors, catalog, level.power.id, `${label}: poder`);
      }
    }
  });
}

/**
 * Valida um objeto já lido do JSON. Recusa versão desconhecida e ids que não
 * existem no catálogo.
 *
 * @returns {{ok: boolean, snapshot?: object, errors: string[]}}
 */
export function validateSnapshot(snapshot) {
  const errors = [];

  if (!isPlainObject(snapshot) || snapshot.format !== CHARACTER_FORMAT) {
    return { ok: false, errors: ["O arquivo não é uma ficha de Tormenta20."] };
  }
  if (!Number.isInteger(snapshot.schemaVersion)) {
    return {
      ok: false,
      errors: ["O arquivo não informa a versão do formato."],
    };
  }
  if (snapshot.schemaVersion > SCHEMA_VERSION) {
    return {
      ok: false,
      errors: [
        `Versão ${snapshot.schemaVersion} do formato é mais nova que a suportada (${SCHEMA_VERSION}). Atualize o site.`,
      ],
    };
  }
  if (snapshot.schemaVersion < 1) {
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
  return { ok: true, snapshot, errors: [] };
}

/**
 * Lê o texto de um arquivo de ficha e valida.
 *
 * @param {string} text
 */
export function parseCharacterFile(text) {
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

/**
 * Converte um snapshot válido no estado usado pela tela.
 */
export function snapshotToState(snapshot) {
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

export function getCharacterFileName(name) {
  const slug = String(name || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `ficha-${slug || "personagem"}.json`;
}

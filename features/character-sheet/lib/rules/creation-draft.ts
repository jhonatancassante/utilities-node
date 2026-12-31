import type {
  AttributeId,
  Attributes,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { RaceSelections } from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  applyStartingEquipment,
  type OriginItemChoice,
} from "@/features/character-sheet/lib/rules/starting-items.ts";
import { ATTRIBUTE_IDS } from "@/features/character-sheet/lib/rules/constants.ts";
import {
  assignKhalmyrValue,
  KHALMYR_DEFAULT_ASSIGNMENT,
} from "@/features/character-sheet/lib/rules/attributes.ts";
import { getOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.ts";
import { raceAllowsOrigin } from "@/features/character-sheet/lib/rules/choices.ts";
import {
  getExpectedOriginPowers,
  getOriginSkills,
  getRegionalOriginDefaults,
} from "@/features/character-sheet/lib/rules/origin-effects.ts";
import {
  initialVitals,
  type Vitals,
} from "@/features/character-sheet/lib/vitals.ts";

export type EquipmentType =
  "item" | "weapon" | "armor" | "shield" | "ammunition" | "custom";

// Linha do inventário gravada na ficha.
export type EquipmentEntry = {
  type: EquipmentType;
  id: string;
  quantity: number;
  name?: string;
  displayName?: string;
  description?: string;
  spaces?: number | null;
  value?: number;
  apparentValue?: number;
  actualValue?: number;
  selectedSkill?: string;
  source?: string;
  inUse?: boolean;
  materialId?: string;
  enchantmentIds?: string[];
};

export type ClassEquipmentChoices = {
  simpleWeaponId: string;
  martialWeaponId: string;
  armorId: string;
  shieldId: string;
};

// Escolhas do equipamento inicial: da classe e, pelo índice do item, da origem.
export type StartingEquipmentChoices = {
  class?: Partial<ClassEquipmentChoices>;
  origin?: Record<number, OriginItemChoice | undefined>;
};

export type DraftEquipment = {
  armorId: string;
  shieldId: string;
  armorMaterialId?: string;
  shieldMaterialId?: string;
  armorEnchantmentIds?: string[];
  shieldEnchantmentIds?: string[];
  items: EquipmentEntry[];
  coins?: number;
  startingEquipment?: {
    classId: string;
    originId: string;
    choices?: StartingEquipmentChoices;
  };
};

export type RolledAttribute = {
  id: string;
  dice: number[];
  roll: number;
  modifier: number;
  rerolls: number;
};

export type PartnerSelection = {
  id: string;
  level?: string;
  skills?: string[];
  mounted?: boolean;
  // Montaria sagrada do paladino.
  sacred?: boolean;
  outsideLimit?: boolean;
};

// O que o jogador define num parceiro dado pela origem ou por um poder.
export type PartnerOptions = {
  // Elemento e tipo do alikunhá ("air:guardiao").
  choice?: string;
  partnerId?: string;
  skills?: string[];
  mounted?: boolean;
};

// Escolhas da origem, incluindo as que o mestre define e as das regionais.
export type OriginSelections = {
  [choiceId: string]: string | Record<string, string> | undefined;
  combatPower?: string;
  tormentaPower?: string;
  craftSpecialization?: string;
  gameMasterSkill?: string;
  gameMasterPower?: string;
  generalPower?: string;
  classPower?: string;
  powerKind?: string;
  musicPower?: string;
  attribute?: string;
  spellId?: string;
  tattoo?: string;
  skill?: string;
  mode?: string;
  nature?: string;
  featureId?: string;
  featureClassId?: string;
  skillReplacements?: Record<string, string>;
};

// Escolhas da linhagem do feiticeiro.
export type BloodlineChoices = {
  damageType?: string;
  deityId?: string;
  spellId?: string;
  powerId?: string;
  spellIds?: string[];
  superiorSpellIds?: Record<string, string>;
};

export type ClassChoices = {
  magicPath?: string;
  // Nome antigo de `magicPath`.
  path?: string;
  bloodlineId?: string;
  bloodlineChoices?: BloodlineChoices;
};

// Escolhas de habilidades de classe feitas num nível.
export type FeatureChoices = {
  [choiceId: string]: unknown;
  specialistSkillIds?: string[];
  prototype?: PrototypeChoice;
  explorer?: { mode?: string; terrainId?: string };
  knightPath?: string;
  paladinBlessing?: string;
  // Do treinador.
  companion?: TrainerCompanionChoice;
  secondCompanion?: TrainerCompanionChoice;
  training?: string;
  trainerTricks?: {
    companion?: number | string;
    id?: string;
    option?: string;
  }[];
};

// Melhor amigo do treinador, como o jogador o define.
export type TrainerCompanionChoice = {
  type?: string;
  size?: string;
  weaponType?: string;
  skills?: string[];
  energy?: string;
  isMount?: boolean;
  tricks?: { id?: string; option?: string }[];
};

export type PrototypeChoice = {
  type?: string;
  description?: string;
  items?: { name?: string; price?: string | number }[];
};

export type CharacterDraft = {
  name: string;
  gender: string;
  imageUrl: string;
  equipment: DraftEquipment;
  attributeMethod: string;
  attributeRolls: Attributes;
  rolledAttributeResults: RolledAttribute[];
  rolledAttributeAssignments: Record<AttributeId, string>;
  raceId: string;
  classId: string;
  originId: string;
  deityId: string;
  openDevotions: boolean;
  openRaces: boolean;
  openRaceAttributes: string[];
  ageBracket: string;
  ageComplications: string[];
  agePower: string;
  specialDevoteeGroup: string;
  lenaClericHasGivenBirth: boolean;
  worshipGood: boolean;
  worshipPantheon: boolean;
  worshipArton: boolean;
  fundamentalist: boolean;
  fundamentalistDogmaKind: string;
  fundamentalistPowerId: string;
  pantheonEnergy: string;
  distinctionIds: string[];
  divineStatus: number;
  partners: PartnerSelection[];
  originPartners: Record<string, PartnerOptions>;
  grantedPartners: Record<string, PartnerOptions>;
  baseAttributes: Attributes;
  flexibleAttributes: string[];
  racialSkills: string[];
  raceSelections: RaceSelections;
  classChoices: ClassChoices;
  classFeatureChoices: FeatureChoices;
  selectedSchoolsByClass: Record<string, string[]>;
  knownSpellsByClass: Record<string, string[]>;
  classSkills: string[];
  classSkillGroupSelections: Record<string, string>;
  intelligenceSkills: string[];
  originSkills: string[];
  originPowers: string[];
  originSpecialSelections: OriginSelections;
  deityPowers: string[];
  versatilitySkills: string[];
  versatilityPower: string;
  deformitySkills: string[];
  deformityPower: string;
  skillSpecializations: Record<string, string | string[]>;
  // PV e PM perdidos e efeitos ligados na mesa.
  vitals: Vitals;
  // Vale no mínimo a do nível: quem lê é `buildSheetView`.
  experience: number;
};

type ListKey = {
  [Key in keyof CharacterDraft]: CharacterDraft[Key] extends string[]
    ? Key
    : never;
}[keyof CharacterDraft];

type NestedKey =
  | "equipment"
  | "attributeRolls"
  | "baseAttributes"
  | "rolledAttributeAssignments"
  | "raceSelections"
  | "classChoices"
  | "classFeatureChoices"
  | "classSkillGroupSelections"
  | "originSpecialSelections"
  | "originPartners"
  | "grantedPartners"
  | "skillSpecializations";

export type DraftAction =
  | {
      type: "set";
      key: keyof CharacterDraft;
      value: CharacterDraft[keyof CharacterDraft];
    }
  | {
      type: "setNested";
      key: NestedKey;
      field: string | number;
      value: unknown;
    }
  | { type: "setClassFeatureChoice"; key: string; value: unknown }
  | { type: "toggleClassFeatureValue"; key: string; value: string }
  | {
      type: "setPrototypeItem";
      itemIndex: number;
      field: "name" | "price";
      value: string | number;
    }
  | {
      type: "setSpellSelection";
      key: "knownSpellsByClass" | "selectedSchoolsByClass";
      classId: string;
      index: number;
      value: string;
    }
  | { type: "setSchool"; classId: string; schoolId: string; checked: boolean }
  | { type: "toggleSchool"; schoolId: string }
  | { type: "setAttributeMethod"; attributeMethod: string }
  | { type: "setAgeBracket"; ageBracket: string }
  | { type: "assignKhalmyr"; attribute: AttributeId; value: number }
  | { type: "resetKhalmyr" }
  | { type: "setRolledResults"; results: RolledAttribute[] }
  | { type: "assignRolledAttribute"; attribute: AttributeId; resultId: string }
  // Sem `mode`, alterna o valor na lista.
  | {
      type: "changeArray";
      key: ListKey;
      value: string;
      mode?: "add" | "remove" | "toggle";
    }
  | { type: "changeRace"; raceId: string }
  | { type: "changeClass"; classId: string }
  | { type: "changeOrigin"; originId: string }
  // Valor vazio apaga a escolha.
  | {
      type: "setRegionalOriginSelection";
      values: Record<
        string,
        string | Record<string, string> | null | undefined
      >;
    }
  | { type: "changeDeity"; deityId: string }
  | {
      type: "applyStartingEquipment";
      // Só o que mudou nas escolhas do equipamento inicial.
      choices?: StartingEquipmentChoices;
    }
  | { type: "load"; draft: Partial<CharacterDraft> }
  | { type: "reset" };

const emptyAttributes = () =>
  Object.fromEntries(
    ATTRIBUTE_IDS.map((attribute) => [attribute, 0]),
  ) as Attributes;

const emptyAssignments = () =>
  Object.fromEntries(
    ATTRIBUTE_IDS.map((attribute) => [attribute, ""]),
  ) as Record<AttributeId, string>;

export const initialDraft: CharacterDraft = {
  name: "",
  gender: "",
  imageUrl: "",
  equipment: { armorId: "", shieldId: "", items: [] },
  attributeMethod: "point-buy",
  attributeRolls: emptyAttributes(),
  rolledAttributeResults: [],
  rolledAttributeAssignments: emptyAssignments(),
  raceId: "human",
  classId: "warrior",
  originId: "acolyte",
  deityId: "",
  openDevotions: false,
  openRaces: false,
  openRaceAttributes: [],
  ageBracket: "young",
  ageComplications: [],
  agePower: "",
  specialDevoteeGroup: "",
  lenaClericHasGivenBirth: false,
  worshipGood: false,
  worshipPantheon: false,
  worshipArton: false,
  fundamentalist: false,
  fundamentalistDogmaKind: "",
  fundamentalistPowerId: "",
  pantheonEnergy: "",
  distinctionIds: [],
  divineStatus: 0,
  partners: [],
  originPartners: {},
  grantedPartners: {},
  baseAttributes: emptyAttributes(),
  flexibleAttributes: [],
  racialSkills: [],
  raceSelections: {},
  classChoices: {},
  classFeatureChoices: {},
  selectedSchoolsByClass: {},
  knownSpellsByClass: {},
  classSkills: [],
  classSkillGroupSelections: {},
  intelligenceSkills: [],
  originSkills: [],
  originPowers: [],
  originSpecialSelections: {},
  deityPowers: [],
  versatilitySkills: [],
  versatilityPower: "",
  deformitySkills: [],
  deformityPower: "",
  skillSpecializations: {},
  vitals: initialVitals,
  experience: 0,
};

const withStartingEquipment = (
  draft: CharacterDraft,
  changes?: StartingEquipmentChoices,
): CharacterDraft => ({
  ...draft,
  equipment: applyStartingEquipment(draft.equipment, { ...draft, changes }),
});

// Ficha nova. `initialDraft` completa as fichas carregadas, que não podem ganhar
// itens por isso.
export const newDraft = withStartingEquipment(initialDraft);

const resetDevotion = {
  specialDevoteeGroup: "",
  lenaClericHasGivenBirth: false,
  worshipGood: false,
  worshipPantheon: false,
  worshipArton: false,
  fundamentalist: false,
  fundamentalistDogmaKind: "",
  fundamentalistPowerId: "",
  pantheonEnergy: "",
};

const resetRolls = () => ({
  attributeRolls: emptyAttributes(),
  rolledAttributeAssignments: emptyAssignments(),
});

function toggleInList(selected: string[], value: string) {
  return selected.includes(value)
    ? selected.filter((entry) => entry !== value)
    : [...selected, value];
}

const ATTRIBUTE_DEPENDENT_KEYS: (keyof CharacterDraft)[] = [
  "attributeMethod",
  "attributeRolls",
  "baseAttributes",
  "raceSelections",
  "raceId",
  "openRaces",
  "openRaceAttributes",
  "flexibleAttributes",
  "ageBracket",
];

// Só o bônus de atributo da origem: as outras escolhas dela não contam.
const getOriginAttributeBonus = (draft: CharacterDraft) =>
  getOriginEffects(draft.originId, draft.originSpecialSelections)
    .attributeBonus;

// Perícias extras de Inteligência dependem do modificador do atributo. Se
// qualquer entrada do cálculo mudar, a escolha antiga pode passar do limite e
// ficar escondida na tela, bloqueando a finalização; por isso é refeita.
function clearStaleAttributeChoices(
  previous: CharacterDraft,
  next: CharacterDraft,
): CharacterDraft {
  if (next === previous || !next.intelligenceSkills?.length) {
    return next;
  }

  const changed =
    ATTRIBUTE_DEPENDENT_KEYS.some(
      (key) => JSON.stringify(previous[key]) !== JSON.stringify(next[key]),
    ) ||
    JSON.stringify(getOriginAttributeBonus(previous)) !==
      JSON.stringify(getOriginAttributeBonus(next));

  return changed ? { ...next, intelligenceSkills: [] } : next;
}

// Reducer puro do rascunho da ficha. Cada ação tem um nome e devolve um novo
// rascunho; ações desconhecidas devolvem o rascunho sem alterações.
export function draftReducer(
  draft: CharacterDraft,
  action: DraftAction,
): CharacterDraft {
  const next = reduceDraft(draft, action);

  // A ficha carregada é outra: as perícias dela já valem para os seus atributos.
  return action.type === "load"
    ? next
    : clearStaleAttributeChoices(draft, next);
}

function reduceDraft(
  draft: CharacterDraft,
  action: DraftAction,
): CharacterDraft {
  switch (action.type) {
    case "set":
      return { ...draft, [action.key]: action.value };

    case "setNested":
      return {
        ...draft,
        [action.key]: { ...draft[action.key], [action.field]: action.value },
      };

    case "setClassFeatureChoice":
      return {
        ...draft,
        classFeatureChoices: {
          ...draft.classFeatureChoices,
          [action.key]: action.value,
        },
      };

    case "toggleClassFeatureValue": {
      // As habilidades alternadas aqui guardam listas de ids.
      const selected = (draft.classFeatureChoices?.[action.key] ||
        []) as string[];

      return {
        ...draft,
        classFeatureChoices: {
          ...draft.classFeatureChoices,
          [action.key]: toggleInList(selected, action.value),
        },
      };
    }

    case "setPrototypeItem": {
      const prototype = draft.classFeatureChoices?.prototype || {};
      const items = [...(prototype.items || [])];
      while (items.length < 10) {
        items.push({ name: "", price: "" });
      }
      items[action.itemIndex] = {
        ...items[action.itemIndex],
        [action.field]: action.value,
      };

      return {
        ...draft,
        classFeatureChoices: {
          ...draft.classFeatureChoices,
          prototype: { ...prototype, items },
        },
      };
    }

    case "setSpellSelection": {
      const classSelections = [...(draft[action.key]?.[action.classId] || [])];
      classSelections[action.index] = action.value;

      return {
        ...draft,
        [action.key]: {
          ...draft[action.key],
          [action.classId]: classSelections,
        },
      };
    }

    case "setSchool": {
      const selected = draft.selectedSchoolsByClass?.[action.classId] || [];
      let next: string[];

      if (!action.checked) {
        next = selected.filter((id) => id !== action.schoolId);
      } else if (selected.length < 3 && !selected.includes(action.schoolId)) {
        next = [...selected, action.schoolId];
      } else {
        next = selected;
      }

      return {
        ...draft,
        selectedSchoolsByClass: {
          ...draft.selectedSchoolsByClass,
          [action.classId]: next,
        },
      };
    }

    case "toggleSchool": {
      const selected = draft.selectedSchoolsByClass?.[draft.classId] || [];

      return draftReducer(draft, {
        type: "setSchool",
        classId: draft.classId,
        schoolId: action.schoolId,
        checked: !selected.includes(action.schoolId),
      });
    }

    case "setAttributeMethod":
      return {
        ...draft,
        attributeMethod: action.attributeMethod,
        // Khalmyr parte com todos os atributos em 0; os demais métodos mantêm
        // os valores atuais.
        baseAttributes:
          action.attributeMethod === "khalmyr"
            ? { ...KHALMYR_DEFAULT_ASSIGNMENT }
            : draft.baseAttributes,
        rolledAttributeResults: [],
        ...resetRolls(),
      };

    case "setAgeBracket":
      // Trocar de faixa etária refaz as escolhas que dependem dela.
      return {
        ...draft,
        ageBracket: action.ageBracket,
        ageComplications: [],
        agePower: "",
      };

    case "assignKhalmyr":
      return {
        ...draft,
        baseAttributes: assignKhalmyrValue(
          draft.baseAttributes,
          action.attribute,
          action.value,
        ),
      };

    case "resetKhalmyr":
      return { ...draft, baseAttributes: { ...KHALMYR_DEFAULT_ASSIGNMENT } };

    case "setRolledResults":
      return {
        ...draft,
        rolledAttributeResults: action.results,
        ...resetRolls(),
      };

    case "assignRolledAttribute": {
      const { attribute, resultId } = action;
      const result = draft.rolledAttributeResults.find(
        ({ id }) => id === resultId,
      );
      const alreadyAssigned = Object.entries(
        draft.rolledAttributeAssignments,
      ).some(
        ([assignedAttribute, assignedId]) =>
          assignedAttribute !== attribute && assignedId === resultId,
      );

      if (resultId && (!result || alreadyAssigned)) {
        return draft;
      }

      return {
        ...draft,
        attributeRolls: {
          ...draft.attributeRolls,
          [attribute]: result?.roll ?? 0,
        },
        rolledAttributeAssignments: {
          ...draft.rolledAttributeAssignments,
          [attribute]: resultId,
        },
      };
    }

    case "changeArray": {
      const selected = draft[action.key] || [];
      let next: string[];

      if (action.mode === "add") {
        next = [...selected, action.value];
      } else if (action.mode === "remove") {
        const index = selected.indexOf(action.value);
        next = selected.filter((_, itemIndex) => itemIndex !== index);
      } else {
        next = toggleInList(selected, action.value);
      }

      return { ...draft, [action.key]: next };
    }

    case "changeRace":
      return withStartingEquipment({
        ...initialDraft,
        name: draft.name,
        gender: draft.gender,
        imageUrl: draft.imageUrl,
        classId: draft.classId,
        originId: raceAllowsOrigin(action.raceId) ? draft.originId : "",
        openDevotions: draft.openDevotions,
        openRaces: draft.openRaces,
        ageBracket: draft.ageBracket,
        attributeMethod: draft.attributeMethod,
        attributeRolls: draft.attributeRolls,
        rolledAttributeResults: draft.rolledAttributeResults,
        rolledAttributeAssignments: draft.rolledAttributeAssignments,
        raceId: action.raceId,
        baseAttributes: draft.baseAttributes,
      });

    case "changeClass":
      return withStartingEquipment({
        ...draft,
        classId: action.classId,
        classSkills: [],
        classSkillGroupSelections: {},
        intelligenceSkills: [],
        classChoices: {},
        classFeatureChoices: {},
        deityPowers: [],
        deityId: "",
        ...resetDevotion,
      });

    case "changeOrigin": {
      // Origens regionais têm benefício fixo: perícias, poderes e Ofício já
      // entram preenchidos, e o jogador só faz as escolhas extras.
      const regionalDefaults = getRegionalOriginDefaults(action.originId);

      return withStartingEquipment({
        ...draft,
        originId: action.originId,
        originSkills: regionalDefaults?.originSkills || [],
        originPowers: regionalDefaults?.originPowers || [],
        originSpecialSelections:
          regionalDefaults?.originSpecialSelections || {},
        originPartners: {},
      });
    }

    // Escolha extra da origem regional (atributo, poder, magia, tatuagem...).
    // Mantém perícias e poderes fixos coerentes com as trocas e escolhas.
    case "setRegionalOriginSelection": {
      const selections = { ...draft.originSpecialSelections };

      for (const [key, value] of Object.entries(action.values)) {
        if (value === "" || value === null || value === undefined) {
          delete selections[key];
        } else {
          selections[key] = value;
        }
      }

      return {
        ...draft,
        originSkills: getOriginSkills(draft.originId, selections),
        originPowers: getExpectedOriginPowers(draft.originId, selections),
        originSpecialSelections: selections,
      };
    }

    case "changeDeity":
      return {
        ...draft,
        deityId: action.deityId,
        deityPowers: [],
        ...(action.deityId ? { divineStatus: 0 } : {}),
        ...resetDevotion,
      };

    case "applyStartingEquipment":
      return withStartingEquipment(draft, action.choices);

    // Carrega uma ficha importada: parte do rascunho inicial para que campos
    // ausentes em arquivos de versões antigas recebam o valor padrão.
    case "load":
      return { ...initialDraft, ...action.draft };

    case "reset":
      return newDraft;

    default:
      return draft;
  }
}

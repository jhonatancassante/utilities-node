import { ATTRIBUTE_IDS } from "@/features/character-sheet/lib/rules/constants.js";
import {
  assignKhalmyrValue,
  KHALMYR_DEFAULT_ASSIGNMENT,
} from "@/features/character-sheet/lib/rules/attributes.js";
import { raceAllowsOrigin } from "@/features/character-sheet/lib/rules/choices.js";
import {
  getExpectedOriginPowers,
  getOriginSkills,
  getRegionalOriginDefaults,
} from "@/features/character-sheet/lib/rules/origin-effects.js";

const emptyAttributes = () =>
  Object.fromEntries(ATTRIBUTE_IDS.map((attribute) => [attribute, 0]));

const emptyAssignments = () =>
  Object.fromEntries(ATTRIBUTE_IDS.map((attribute) => [attribute, ""]));

export const initialDraft = {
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
};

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

function toggleInList(selected, value) {
  return selected.includes(value)
    ? selected.filter((entry) => entry !== value)
    : [...selected, value];
}

const ATTRIBUTE_DEPENDENT_KEYS = [
  "attributeMethod",
  "attributeRolls",
  "baseAttributes",
  "raceSelections",
  "raceId",
  "openRaces",
  "openRaceAttributes",
  "ageBracket",
];

// Perícias extras de Inteligência dependem do modificador do atributo. Se
// qualquer entrada do cálculo mudar, a escolha antiga pode passar do limite e
// ficar escondida na tela, bloqueando a finalização; por isso é refeita.
function clearStaleAttributeChoices(previous, next) {
  if (next === previous || !next.intelligenceSkills?.length) {
    return next;
  }

  const changed = ATTRIBUTE_DEPENDENT_KEYS.some(
    (key) => JSON.stringify(previous[key]) !== JSON.stringify(next[key]),
  );

  return changed ? { ...next, intelligenceSkills: [] } : next;
}

// Reducer puro do rascunho da ficha. Cada ação tem um nome e devolve um novo
// rascunho; ações desconhecidas devolvem o rascunho sem alterações.
export function draftReducer(draft, action) {
  return clearStaleAttributeChoices(draft, reduceDraft(draft, action));
}

function reduceDraft(draft, action) {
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
      const selected = draft.classFeatureChoices?.[action.key] || [];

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
      let next;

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
      let next;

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
      return {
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
      };

    case "changeClass":
      return {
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
      };

    case "changeOrigin": {
      // Origens regionais têm benefício fixo: perícias, poderes e Ofício já
      // entram preenchidos, e o jogador só faz as escolhas extras.
      const regionalDefaults = getRegionalOriginDefaults(action.originId);

      return {
        ...draft,
        originId: action.originId,
        originSkills: regionalDefaults?.originSkills || [],
        originPowers: regionalDefaults?.originPowers || [],
        originSpecialSelections:
          regionalDefaults?.originSpecialSelections || {},
        originPartners: {},
      };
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

    case "applyStartingEquipment": {
      const manualItems = draft.equipment.items.filter(
        (item) => item.source !== "starting-equipment",
      );

      return {
        ...draft,
        equipment: {
          ...draft.equipment,
          armorId: action.armorId,
          shieldId: action.shieldId,
          items: [...manualItems, ...action.items],
          startingEquipment: {
            classId: action.classId,
            originId: action.originId,
            ...(action.choices ? { choices: action.choices } : {}),
          },
        },
      };
    }

    // Carrega uma ficha importada: parte do rascunho inicial para que campos
    // ausentes em arquivos de versões antigas recebam o valor padrão.
    case "load":
      return { ...initialDraft, ...action.draft };

    case "reset":
      return initialDraft;

    default:
      return draft;
  }
}

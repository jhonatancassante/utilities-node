import { useCallback, useMemo, useState } from "react";

import FieldError from "@/components/FieldError";
import CharacterProgression, {
  classFeatureLabels,
} from "@/features/character-sheet/components/CharacterProgression";
import EquipmentInventory from "@/features/character-sheet/components/EquipmentInventory";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import { rollAttributeSet } from "@/features/character-sheet/lib/attribute-rolling.js";
import { evaluateRequirements } from "@/features/character-sheet/lib/rules/choices.js";
import {
  ARCANIST_PATH_LABELS,
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  ATTRIBUTE_POINT_BUY_COSTS,
  SPELL_SCHOOLS,
  SPELLCASTING_CLASS_IDS,
} from "@/features/character-sheet/lib/rules/constants.js";
import {
  normalizeCraftSpecialization,
  validateCharacterCreation,
} from "@/features/character-sheet/lib/rules/creation-validation.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers.js";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import {
  getRaceFeatureDetails,
  races,
} from "@/features/character-sheet/lib/rules/data/races.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";
import {
  getSpellcastingProgress,
  resolveSpellcastingLoadout,
} from "@/features/character-sheet/lib/rules/spellcasting.js";
import {
  initialMoneyByLevel,
  rollInitialMoney,
} from "@/features/character-sheet/lib/rules/starting-money.js";

import styles from "./CharacterCreator.module.css";

const initialAttributes = Object.fromEntries(
  ATTRIBUTE_IDS.map((attribute) => [attribute, 0]),
);

const initialDraft = {
  name: "",
  gender: "",
  equipment: { armorId: "", shieldId: "", items: [] },
  attributeMethod: "point-buy",
  attributeRolls: Object.fromEntries(
    ATTRIBUTE_IDS.map((attribute) => [attribute, 0]),
  ),
  rolledAttributeResults: [],
  rolledAttributeAssignments: Object.fromEntries(
    ATTRIBUTE_IDS.map((attribute) => [attribute, ""]),
  ),
  raceId: "human",
  classId: "warrior",
  originId: "acolyte",
  deityId: "",
  specialDevoteeGroup: "",
  lenaClericHasGivenBirth: false,
  worshipGood: false,
  worshipPantheon: false,
  pantheonEnergy: "",
  baseAttributes: initialAttributes,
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

const spellSchoolOptions = Object.entries(SPELL_SCHOOLS);

const attributeValues = Object.keys(ATTRIBUTE_POINT_BUY_COSTS)
  .map(Number)
  .sort((a, b) => a - b);

const sortedOptions = (catalog) =>
  Object.values(catalog).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

const skillOptions = sortedOptions(skills);
const powerOptions = sortedOptions(generalPowers);
const tormentaPowerOptions = sortedOptions(tormentaPowers);

function labelForId(id) {
  return id
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const featureLabels = {
  versatile: "Versátil",
  "rock-knowledge": "Conhecimento das Rochas",
  "slow-and-steady": "Devagar e Sempre",
  "tough-as-stone": "Duro como Pedra",
  "heredrimm-tradition": "Tradição de Heredrimm",
  "friend-of-plants": "Amiga das Plantas",
  "allihanna-armor": "Armadura de Allihanna",
  "wild-empathy": "Empatia Selvagem",
  "grace-of-glorienn": "Graça de Glórienn",
  "magical-blood": "Sangue Mágico",
  "elven-senses": "Sentidos Élficos",
  ingenious: "Engenhosidade",
  spelunker: "Espelunqueiro",
  "slender-pest": "Peste Esguia",
  "street-rat": "Rato das Ruas",
  "spawn-of-tormenta": "Cria da Tormenta",
  deformity: "Deformidade",
  horns: "Chifres",
  "rigid-hide": "Couro Rígido",
  scent: "Faro",
  "fear-of-heights": "Medo de Altura",
  wishes: "Desejos",
  "elemental-resistance": "Resistência Elemental",
  "mystic-tattoo": "Tatuagem Mística",
  chassis: "Chassi",
  "artificial-creature": "Criatura Artificial",
  "created-purpose": "Propósito de Criação",
  "elemental-source": "Fonte Elemental",
  thrower: "Arremessador",
  "small-and-stout": "Pequeno e Rechonchudo",
  "saving-luck": "Sorte Salvadora",
  hybrid: "Híbrido",
  "fragile-bones": "Ossos Frágeis",
  vanguard: "Vanguardista",
  "spawn-of-megalokk": "Cria de Megalokk",
  "venomous-nature": "Natureza Venenosa",
  "stunning-gaze": "Olhar Atordoante",
  "bone-armor": "Armadura Óssea",
  "posthumous-memory": "Memória Póstuma",
  "skeletal-nature": "Natureza Esquelética",
  "price-of-undeath": "Preço da Não Vida",
  "song-of-the-seas": "Canção dos Mares",
  "master-of-the-trident": "Mestre do Tridente",
  "amphibious-transformation": "Transformação Anfíbia",
  "butterfly-wings": "Asas de Borboleta",
  "nature-spirit": "Espírito da Natureza",
  "faerie-magic": "Magia das Fadas",
  "divine-heritage": "Herança Divina",
  "holy-light": "Luz Sagrada (Aggelus)",
  "unholy-shadows": "Sombras Profanas (Sulfure)",
  "foul-odor": "Mau Cheiro",
  bite: "Mordida",
  reptilian: "Reptiliano",
  "cold-blooded": "Sangue Frio",
  "arcanist-path": "Caminho do Arcanista",
  spellcasting: "Conjuração",
  "spells-circle-1": "Magias de 1º círculo",
  "rage-2": "Fúria +2",
  "inspiration-1": "Inspiração +1",
  audacity: "Audácia",
  insolence: "Insolência",
  "prey-mark-1d4": "Marca da Presa (1d4)",
  tracker: "Rastreador",
  "bulwark-2": "Baluarte +2",
  "code-of-honor": "Código de Honra",
  "faithful-devotee": "Devoto Fiel",
  tough: "Durão",
  "special-attack-4": "Ataque Especial +4",
  ingenuity: "Engenhosidade",
  prototype: "Protótipo",
  "sneak-attack-1d6": "Ataque Furtivo (1d6)",
  expertise: "Especialista",
  "brawl-1d6": "Briga (1d6)",
  "lightning-blow": "Golpe Relâmpago",
  "self-confidence": "Autoconfiança",
  spoils: "Espólios",
  pride: "Orgulho",
  blessed: "Abençoado",
  "hero-code": "Código do Herói",
  "divine-strike-1d8": "Golpe Divino (1d8)",
  ...classFeatureLabels,
};

function getSelectedSkillIds(draft, excludedSource, fixedSkills = []) {
  const selections = {
    fixedClassSkills: fixedSkills,
    classSkillGroupSelections: Object.values(
      draft.classSkillGroupSelections || {},
    ).filter(Boolean),
    racialSkills: draft.racialSkills || [],
    classSkills: draft.classSkills || [],
    intelligenceSkills: draft.intelligenceSkills || [],
    originSkills: draft.originSkills || [],
    versatilitySkills: draft.versatilitySkills || [],
    deformitySkills: draft.deformitySkills || [],
    gameMasterSkill: draft.originSpecialSelections?.gameMasterSkill
      ? [draft.originSpecialSelections.gameMasterSkill]
      : [],
    posthumousMemory:
      draft.raceSelections?.posthumousMemory?.type === "trained-skill"
        ? [draft.raceSelections.posthumousMemory.id]
        : [],
  };

  return [
    ...new Set(
      Object.entries(selections)
        .filter(([source]) => source !== excludedSource)
        .flatMap(([, ids]) => ids)
        .filter((id) => id && id !== "craft"),
    ),
  ];
}

function getPowerRepeatable(powerId) {
  return Boolean(
    generalPowers[powerId]?.repeatable ||
    tormentaPowers[powerId]?.repeatable ||
    grantedPowers[powerId]?.repeatable,
  );
}

function ToggleList({
  options,
  selected,
  onToggle,
  name,
  disabledIds = [],
  maxSelection = Infinity,
}) {
  const selectedCounts = selected.reduce((counts, id) => {
    counts.set(id, (counts.get(id) || 0) + 1);
    return counts;
  }, new Map());

  return (
    <div className={styles.optionGrid}>
      {options.map((option) => {
        const selectedCount = selectedCounts.get(option.id) || 0;
        const isSelected = selectedCount > 0;
        const unavailable = disabledIds.includes(option.id) && !isSelected;
        const limitReached = selected.length >= maxSelection;
        const hasMissingRequirements =
          (option.missingRequirements || []).length > 0;
        const cannotAdd =
          option.disabled ||
          unavailable ||
          hasMissingRequirements ||
          limitReached;
        const disabled =
          (option.disabled && !isSelected) ||
          unavailable ||
          (!isSelected && (limitReached || hasMissingRequirements));

        if (option.repeatable) {
          return (
            <div
              className={
                styles.repeatableOption +
                (isSelected ? " " + styles.switchSelected : "") +
                (disabled ? " " + styles.disabled : "")
              }
              key={option.id}
            >
              <span className={styles.optionDetails}>
                <span>{option.name}</span>
                {hasMissingRequirements && (
                  <small className={styles.missingRequirements}>
                    Pré-requisitos: {option.missingRequirements.join(", ")}.
                  </small>
                )}
              </span>
              <div className={styles.repeatableControls}>
                <button
                  type="button"
                  className={styles.repeatableButton}
                  disabled={!isSelected}
                  onClick={() => onToggle(option.id, "remove")}
                  aria-label={"Remover uma escolha de " + option.name}
                >
                  −
                </button>
                <strong aria-live="polite">{selectedCount}</strong>
                <button
                  type="button"
                  className={styles.repeatableButton}
                  disabled={cannotAdd}
                  onClick={() => onToggle(option.id, "add")}
                  aria-label={"Adicionar uma escolha de " + option.name}
                >
                  +
                </button>
              </div>
            </div>
          );
        }

        return (
          <label
            className={
              styles.switchOption +
              (isSelected ? " " + styles.switchSelected : "") +
              (disabled ? " " + styles.disabled : "")
            }
            key={option.id}
          >
            <input
              type="checkbox"
              role="switch"
              checked={isSelected}
              disabled={disabled}
              onChange={() => onToggle(option.id)}
              aria-label={option.name}
            />
            <span className={styles.switchTrack} aria-hidden="true" />
            <span>{option.name}</span>
          </label>
        );
      })}
      {options.length === 0 && (
        <p className={styles.muted}>Não há opções disponíveis.</p>
      )}
      <span className={styles.srOnly}>{name}</span>
    </div>
  );
}

function CharacterCreator() {
  const [draft, setDraft] = useState(initialDraft);
  const [submitted, setSubmitted] = useState(false);
  const [progressionSummary, setProgressionSummary] = useState(null);
  const [initialMoneyState, setInitialMoneyState] = useState(null);
  const [originMoneyBonus, setOriginMoneyBonus] = useState(0);
  const [originEquipmentValid, setOriginEquipmentValid] = useState(true);

  const handleProgressionSummaryChange = useCallback((summary) => {
    setProgressionSummary(summary);
    const level = summary?.characterLevel;
    if (!level || level < 1 || level > 20) {
      return;
    }

    setInitialMoneyState((current) => {
      if (current?.level === level) {
        return current;
      }

      return level === 1 ? null : { level, value: initialMoneyByLevel[level] };
    });
  }, []);

  const updateStartingEquipment = useCallback(
    ({ classId, originId, armorId, shieldId, items }) => {
      setDraft((current) => {
        const manualItems = current.equipment.items.filter(
          (item) => item.source !== "starting-equipment",
        );

        return {
          ...current,
          equipment: {
            ...current.equipment,
            armorId,
            shieldId,
            items: [...manualItems, ...items],
            startingEquipment: { classId, originId },
          },
        };
      });
    },
    [],
  );
  const [hasStarted, setHasStarted] = useState(false);
  const validation = useMemo(() => validateCharacterCreation(draft), [draft]);

  const currentCharacterLevel = progressionSummary?.characterLevel;

  const initialMoney =
    initialMoneyState && initialMoneyState.level === currentCharacterLevel
      ? initialMoneyState.value
      : currentCharacterLevel === 1
        ? null
        : initialMoneyByLevel[currentCharacterLevel];
  const initialSpellcastingProgress = useMemo(() => {
    if (!SPELLCASTING_CLASS_IDS.includes(draft.classId)) {
      return null;
    }

    try {
      return getSpellcastingProgress({
        classId: draft.classId,
        classLevel: 1,
        classPath: draft.classChoices.magicPath,
        selectedSchools: draft.selectedSchoolsByClass?.[draft.classId] || [],
      });
    } catch {
      return null;
    }
  }, [
    draft.classId,
    draft.classChoices.magicPath,
    draft.selectedSchoolsByClass,
  ]);
  const initialSpellcastingValidation = useMemo(() => {
    if (!SPELLCASTING_CLASS_IDS.includes(draft.classId)) {
      return { valid: true, errors: [] };
    }

    try {
      return resolveSpellcastingLoadout({
        classId: draft.classId,
        classLevel: 1,
        classPath: draft.classChoices.magicPath,
        selectedSchools: draft.selectedSchoolsByClass?.[draft.classId] || [],
        knownSpellIds: draft.knownSpellsByClass?.[draft.classId] || [],
      });
    } catch (error) {
      return { valid: false, errors: [error.message] };
    }
  }, [
    draft.classId,
    draft.classChoices.magicPath,
    draft.selectedSchoolsByClass,
    draft.knownSpellsByClass,
  ]);
  const characterValid =
    validation.valid &&
    initialSpellcastingValidation.valid &&
    originEquipmentValid;

  const selectedRace = races[draft.raceId];
  const selectedClass = classes[draft.classId];
  const selectedOrigin = origins.find(({ id }) => id === draft.originId);
  const selectedDeity = deities[draft.deityId];
  const pointBuy = validation.pointBuy;
  const availablePoints = pointBuy?.availablePoints ?? 10;
  const pointsSpent = pointBuy?.pointsSpent ?? 0;
  const remainingPoints =
    pointBuy?.remainingPoints ?? availablePoints - pointsSpent;
  const sortedRollResults = [...(draft.rolledAttributeResults || [])].sort(
    (a, b) => b.modifier - a.modifier || b.roll - a.roll,
  );

  function updateDraft(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
    setSubmitted(false);
    setHasStarted(true);
  }

  function updateNested(key, field, value) {
    setDraft((current) => ({
      ...current,
      [key]: { ...current[key], [field]: value },
    }));
    setSubmitted(false);
    setHasStarted(true);
  }

  function updateClassFeatureChoice(key, value) {
    setDraft((current) => ({
      ...current,
      classFeatureChoices: {
        ...current.classFeatureChoices,
        [key]: value,
      },
    }));
    setSubmitted(false);
    setHasStarted(true);
  }

  function toggleClassFeatureArray(key, value) {
    setDraft((current) => {
      const selected = current.classFeatureChoices?.[key] || [];
      return {
        ...current,
        classFeatureChoices: {
          ...current.classFeatureChoices,
          [key]: selected.includes(value)
            ? selected.filter((id) => id !== value)
            : [...selected, value],
        },
      };
    });
    setSubmitted(false);
    setHasStarted(true);
  }

  function updatePrototypeItem(itemIndex, key, value) {
    const prototype = draft.classFeatureChoices?.prototype || {};
    const items = [...(prototype.items || [])];
    while (items.length < 10) {
      items.push({ name: "", price: "" });
    }
    items[itemIndex] = { ...items[itemIndex], [key]: value };
    updateClassFeatureChoice("prototype", { ...prototype, items });
  }

  function updateSpellSelection(key, classId, index, value) {
    setDraft((current) => {
      const classSelections = [...(current[key]?.[classId] || [])];
      classSelections[index] = value;
      return {
        ...current,
        [key]: {
          ...current[key],
          [classId]: classSelections,
        },
      };
    });
    setSubmitted(false);
    setHasStarted(true);
  }

  function updateSchoolSelection(classId, schoolId, checked) {
    setDraft((current) => {
      const selected = current.selectedSchoolsByClass?.[classId] || [];
      const next = checked
        ? selected.length < 3 && !selected.includes(schoolId)
          ? [...selected, schoolId]
          : selected
        : selected.filter((id) => id !== schoolId);

      return {
        ...current,
        selectedSchoolsByClass: {
          ...current.selectedSchoolsByClass,
          [classId]: next,
        },
      };
    });
    setSubmitted(false);
    setHasStarted(true);
  }

  function updateSelectedSchool(schoolId) {
    const classId = draft.classId;
    const selected = draft.selectedSchoolsByClass?.[classId] || [];
    updateSchoolSelection(classId, schoolId, !selected.includes(schoolId));
  }

  function handleAttributeMethodChange(attributeMethod) {
    setDraft((current) => ({
      ...current,
      attributeMethod,
      attributeRolls: Object.fromEntries(
        ATTRIBUTE_IDS.map((attribute) => [attribute, 0]),
      ),
      rolledAttributeResults: [],
      rolledAttributeAssignments: Object.fromEntries(
        ATTRIBUTE_IDS.map((attribute) => [attribute, ""]),
      ),
    }));
    setSubmitted(false);
    setHasStarted(true);
  }

  function handleRollAttributes() {
    const { results } = rollAttributeSet();

    setDraft((current) => ({
      ...current,
      attributeRolls: Object.fromEntries(
        ATTRIBUTE_IDS.map((attribute) => [attribute, 0]),
      ),
      rolledAttributeResults: results,
      rolledAttributeAssignments: Object.fromEntries(
        ATTRIBUTE_IDS.map((attribute) => [attribute, ""]),
      ),
    }));
    setSubmitted(false);
    setHasStarted(true);
  }

  function handleRolledAttributeAssignment(attribute, resultId) {
    setDraft((current) => {
      const result = current.rolledAttributeResults.find(
        ({ id }) => id === resultId,
      );
      const alreadyAssigned = Object.entries(
        current.rolledAttributeAssignments,
      ).some(
        ([assignedAttribute, assignedId]) =>
          assignedAttribute !== attribute && assignedId === resultId,
      );

      if (resultId && (!result || alreadyAssigned)) {
        return current;
      }

      return {
        ...current,
        attributeRolls: {
          ...current.attributeRolls,
          [attribute]: result?.roll ?? 0,
        },
        rolledAttributeAssignments: {
          ...current.rolledAttributeAssignments,
          [attribute]: resultId,
        },
      };
    });
    setSubmitted(false);
    setHasStarted(true);
  }

  function toggleArrayValue(key, value, action) {
    setDraft((current) => {
      const selected = current[key] || [];
      let nextSelected;

      if (action === "add") {
        nextSelected = [...selected, value];
      } else if (action === "remove") {
        const index = selected.indexOf(value);
        nextSelected = selected.filter((_, itemIndex) => itemIndex !== index);
      } else {
        nextSelected = selected.includes(value)
          ? selected.filter((entry) => entry !== value)
          : [...selected, value];
      }

      return { ...current, [key]: nextSelected };
    });
    setSubmitted(false);
    setHasStarted(true);
  }

  function handleRaceChange(raceId) {
    setDraft((current) => ({
      ...initialDraft,
      name: current.name,
      gender: current.gender,
      classId: current.classId,
      originId: raceId === "golem" ? "" : current.originId,
      attributeMethod: current.attributeMethod,
      attributeRolls: current.attributeRolls,
      rolledAttributeResults: current.rolledAttributeResults,
      rolledAttributeAssignments: current.rolledAttributeAssignments,
      raceId,
      baseAttributes: current.baseAttributes,
    }));
    setSubmitted(false);
    setHasStarted(true);
  }

  function handleClassChange(classId) {
    setDraft((current) => ({
      ...current,
      classId,
      classSkills: [],
      classSkillGroupSelections: {},
      intelligenceSkills: [],
      classChoices: {},
      classFeatureChoices: {},
      deityPowers: [],
      deityId: "",
      specialDevoteeGroup: "",
      lenaClericHasGivenBirth: false,
      worshipGood: false,
      worshipPantheon: false,
      pantheonEnergy: "",
    }));
    setSubmitted(false);
    setHasStarted(true);
  }

  function handleOriginChange(originId) {
    setDraft((current) => ({
      ...current,
      originId,
      originSkills: [],
      originPowers: [],
      originSpecialSelections: {},
    }));
    setOriginMoneyBonus(0);
    setSubmitted(false);
    setHasStarted(true);
  }

  function handleDeityChange(deityId) {
    setDraft((current) => ({
      ...current,
      deityId,
      specialDevoteeGroup: "",
      lenaClericHasGivenBirth: false,
      deityPowers: [],
      worshipGood: false,
      worshipPantheon: false,
      pantheonEnergy: "",
    }));
    setSubmitted(false);
    setHasStarted(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setHasStarted(true);
  }

  function renderSkillSpecializations(source, selected, allowedOptions = []) {
    return <>{renderCraftSpecialization(source, selected, allowedOptions)}</>;
  }

  function renderCraftSpecialization(source, selected, allowedOptions = []) {
    if (!selected.includes("craft")) {
      return null;
    }

    if (allowedOptions.length > 0) {
      return (
        <label className={styles.field}>
          <span>Especialização de Ofício</span>
          <select
            value={draft.originSpecialSelections.craftSpecialization || ""}
            onChange={(event) =>
              updateNested(
                "originSpecialSelections",
                "craftSpecialization",
                event.target.value,
              )
            }
          >
            <option value="">Selecione</option>
            {allowedOptions.map((specialization) => (
              <option value={specialization} key={specialization}>
                {labelForId(specialization)}
              </option>
            ))}
          </select>
          <FieldError id="origin-craft-error">
            {getFieldErrors("treinamento em ofício")[0]}
          </FieldError>
        </label>
      );
    }

    return (
      <label className={styles.field}>
        <span>Especialização de Ofício</span>
        <input
          value={draft.skillSpecializations[source] || ""}
          onChange={(event) =>
            updateNested("skillSpecializations", source, event.target.value)
          }
          placeholder="Ex.: Armeiro, alquimista, mineiro..."
          maxLength={60}
        />
        <FieldError id={"craft-" + source + "-error"}>
          {getFieldErrors("treinamento em ofício")[0]}
        </FieldError>
      </label>
    );
  }

  const classSkillRules = selectedClass?.trainedSkills;
  const expectedClassSkills = classSkillRules?.choose || 0;
  const fixedSkills = classSkillRules?.fixed || [];
  const getUnavailableSkillIds = (source) =>
    getSelectedSkillIds(draft, source, fixedSkills);
  const selectedPowerSources = {
    originPowers: draft.originPowers || [],
    deityPowers: draft.deityPowers || [],
    versatilityPower: draft.versatilityPower ? [draft.versatilityPower] : [],
    deformityPower: draft.deformityPower ? [draft.deformityPower] : [],
    generalPower: draft.raceSelections.generalPower
      ? [draft.raceSelections.generalPower]
      : [],
    posthumousMemoryPower:
      draft.raceSelections.posthumousMemory?.type === "general-power"
        ? [draft.raceSelections.posthumousMemory.id]
        : [],
    combatPower: draft.originSpecialSelections.combatPower
      ? [draft.originSpecialSelections.combatPower]
      : [],
    tormentaPower: draft.originSpecialSelections.tormentaPower
      ? [draft.originSpecialSelections.tormentaPower]
      : [],
    gameMasterPower: draft.originSpecialSelections.gameMasterPower
      ? [draft.originSpecialSelections.gameMasterPower]
      : [],
  };
  const getUnavailablePowerIds = (source) =>
    Object.entries(selectedPowerSources)
      .filter(([key]) => key !== source)
      .flatMap(([, ids]) => ids)
      .filter((id) => id && !getPowerRepeatable(id));
  const intelligenceCount = Math.max(
    0,
    validation.attributes?.intelligence || 0,
  );
  const intelligenceOptions = skillOptions.filter(
    ({ id }) => !getUnavailableSkillIds("intelligenceSkills").includes(id),
  );
  const deityPowerCount = ["paladin", "cleric", "druid"].includes(draft.classId)
    ? 2
    : 1;
  const deityPowers = selectedDeity
    ? selectedDeity.grantedPowers
        .map((id) => grantedPowers[id])
        .filter(Boolean)
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    : [];

  const classLevelFeatures = getClassLevelFeatures(draft.classId, 1).features;
  const selectedSkillIds = [
    ...fixedSkills,
    ...(draft.racialSkills || []),
    ...Object.values(draft.classSkillGroupSelections || {}),
    ...(draft.classSkills || []),
    ...(draft.intelligenceSkills || []),
    ...(draft.originSkills || []),
    ...(draft.versatilitySkills || []),
    ...(draft.deformitySkills || []),
    draft.originSpecialSelections.gameMasterSkill,
    draft.raceSelections.posthumousMemory?.type === "trained-skill"
      ? draft.raceSelections.posthumousMemory.id
      : "",
  ].filter(Boolean);
  const craftSpecializationValues = [
    ...Object.values(draft.skillSpecializations || {}),
    draft.originSpecialSelections.craftSpecialization,
  ]
    .filter(Boolean)
    .map((value) =>
      value
        .trim()
        .toLocaleLowerCase("pt-BR")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, ""),
    );
  const craftSpecializationSkillIds = Object.entries({
    alquimista: "craft-alchemist",
    escriba: "craft-scribe",
    armeiro: "craft-armorer",
    cozinheiro: "craft-cook",
  })
    .filter(([specialization]) =>
      craftSpecializationValues.some((value) => value.includes(specialization)),
    )
    .map(([, skillId]) => skillId);
  const selectedPowerIdsForRequirements =
    Object.values(selectedPowerSources).flat();
  const powerCharacter = {
    level: 1,
    classIds: [draft.classId],
    classLevels: { [draft.classId]: 1 },
    attributes: validation.attributes || {},
    trainedSkills: [
      ...selectedSkillIds,
      ...craftSpecializationSkillIds,
      ...(selectedSkillIds.length > 0 ? ["chosen-skill"] : []),
    ],
    proficiencies: ["simple-weapons", ...(selectedClass?.proficiencies || [])],
    classFeatures: [...classLevelFeatures, ...(selectedRace?.features || [])],
    maximumSpellCircle: Math.max(
      0,
      ...classLevelFeatures
        .filter((id) => id.startsWith("spells-circle-"))
        .map((id) => Number(id.replace("spells-circle-", ""))),
    ),
    deity: draft.deityId || null,
    powers: selectedPowerIdsForRequirements.filter((id) =>
      Object.hasOwn(generalPowers, id),
    ),
    tormentaPowers: selectedPowerIdsForRequirements.filter((id) =>
      Object.hasOwn(tormentaPowers, id),
    ),
    grantedPowers: selectedPowerIdsForRequirements.filter((id) =>
      Object.hasOwn(grantedPowers, id),
    ),
  };
  const formatMissingPowerRequirement = (requirement) => {
    const levelMatch = requirement.match(/^nível de personagem (\d+)$/);
    if (levelMatch) {
      return levelMatch[1] + "º nível de personagem";
    }

    const powerMatch = requirement.match(/^poder (.+)$/);
    if (powerMatch) {
      const id = powerMatch[1];
      return (
        generalPowers[id]?.name ||
        tormentaPowers[id]?.name ||
        grantedPowers[id]?.name ||
        labelForId(id)
      );
    }

    const skillMatch = requirement.match(/^treinamento em (.+)$/);
    if (skillMatch) {
      const id = skillMatch[1];
      return skills[id]?.name || labelForId(id);
    }

    const attributeMatch = requirement.match(/^(\w+) (\d+)$/);
    if (attributeMatch) {
      const attribute = ATTRIBUTE_LABELS[attributeMatch[1]];
      return attribute ? attribute + " " + attributeMatch[2] : requirement;
    }

    const proficiencyLabels = {
      "heavy-armor": "armaduras pesadas",
      shields: "escudos",
      "martial-weapons": "armas marciais",
      "chosen-weapon": "arma escolhida",
    };
    if (requirement.startsWith("proficiência: ")) {
      const id = requirement.slice("proficiência: ".length);
      return "proficiência em " + (proficiencyLabels[id] || labelForId(id));
    }

    if (requirement.startsWith("habilidade de classe ")) {
      const id = requirement.slice("habilidade de classe ".length);
      return featureLabels[id] || labelForId(id);
    }

    if (requirement.startsWith("devoção a ")) {
      const id = requirement.slice("devoção a ".length);
      return "devoção a " + (deities[id]?.name || labelForId(id));
    }

    if (requirement.startsWith("classe ")) {
      const id = requirement.slice("classe ".length);
      return classes[id]?.name || labelForId(id);
    }

    return requirement;
  };
  const getPowerOptions = (options, source) =>
    options.map((option) => {
      const evaluation = evaluateRequirements(
        option.requirements || {},
        powerCharacter,
      );
      const unavailable = getUnavailablePowerIds(source).includes(option.id);

      return {
        ...option,
        disabled: unavailable,
        missingRequirements: evaluation.missing
          .map(formatMissingPowerRequirement)
          .sort((a, b) => {
            const aIsLevel = a.includes("nível de personagem");
            const bIsLevel = b.includes("nível de personagem");

            return Number(bIsLevel) - Number(aIsLevel);
          }),
      };
    });
  const selectedPowerIds = [
    ...(draft.originId === "amnesiac"
      ? ["gradual-memories", draft.originSpecialSelections.gameMasterPower]
      : draft.originPowers),
    draft.originSpecialSelections.combatPower,
    draft.originSpecialSelections.tormentaPower,
    ...draft.deityPowers,
    draft.versatilityPower,
    draft.deformityPower,
    draft.raceSelections.generalPower,
    draft.raceSelections.posthumousMemory?.type === "general-power"
      ? draft.raceSelections.posthumousMemory.id
      : "",
  ].filter(Boolean);
  const selectedPowerCounts = selectedPowerIds.reduce((counts, id) => {
    counts.set(id, (counts.get(id) || 0) + 1);
    return counts;
  }, new Map());
  const selectedPowerNames = [...selectedPowerCounts.entries()].map(
    ([id, count]) => {
      const name =
        originPowers[id]?.name ||
        generalPowers[id]?.name ||
        grantedPowers[id]?.name ||
        tormentaPowers[id]?.name ||
        labelForId(id);

      return count > 1 ? name + " (" + count + "x)" : name;
    },
  );
  const raceFeatureNames = getRaceFeatureDetails(
    draft.raceId,
    draft.raceSelections || {},
  ).map(({ name }) => name);
  const classFeatureNames = getClassLevelFeatures(
    draft.classId,
    1,
  ).features.map((id) => featureLabels[id] || labelForId(id));
  const craftSpecializationLabels = [
    fixedSkills.includes("craft") &&
      draft.skillSpecializations.fixedClassSkills,
    draft.racialSkills.includes("craft") &&
      draft.skillSpecializations.racialSkills,
    draft.classSkills.includes("craft") &&
      draft.skillSpecializations.classSkills,
    draft.intelligenceSkills.includes("craft") &&
      draft.skillSpecializations.intelligenceSkills,
    draft.originSkills.includes("craft") &&
      (selectedOrigin?.specializations?.length
        ? draft.originSpecialSelections.craftSpecialization
        : draft.skillSpecializations.originSkills),
    draft.versatilitySkills.includes("craft") &&
      draft.skillSpecializations.versatilitySkills,
    draft.deformitySkills.includes("craft") &&
      draft.skillSpecializations.deformitySkills,
    draft.originSpecialSelections.gameMasterSkill === "craft" &&
      draft.skillSpecializations.gameMasterSkill,
    draft.raceSelections.posthumousMemory?.type === "trained-skill" &&
      draft.raceSelections.posthumousMemory.id === "craft" &&
      draft.skillSpecializations.posthumousMemory,
  ]
    .filter((value) => typeof value === "string" && value.trim())
    .map((value) => value.trim());
  const formattedCraftSpecializationLabels = craftSpecializationLabels.map(
    (value) => {
      const knownSpecializations = {
        alchemist: "Alquimista",
        cook: "Cozinheiro",
        farmer: "Fazendeiro",
        miner: "Minerador",
      };

      return knownSpecializations[value] || value;
    },
  );
  const skillSummaryRows = Object.keys(skills).flatMap((id) => {
    const trained = validation.trainedSkills.includes(id);
    const score = validation.skillScores[id];

    if (id === "craft" && formattedCraftSpecializationLabels.length > 0) {
      return formattedCraftSpecializationLabels.map((specialization, index) => {
        const racialBonus = validation.racialSkillSpecializationBonus;
        const specializationBonus =
          racialBonus &&
          normalizeCraftSpecialization(specialization) ===
            racialBonus.specialization
            ? racialBonus.bonus
            : 0;

        return {
          id: "craft-" + index,
          name: "Ofício (" + specialization + ")",
          trained,
          trainedOnly: true,
          score:
            score === null || score === undefined
              ? score
              : score + specializationBonus,
        };
      });
    }

    return [
      {
        id,
        name: skills[id].name,
        trained,
        trainedOnly: skills[id].trainedOnly,
        score,
      },
    ];
  });

  const getFieldErrors = (...terms) =>
    hasStarted
      ? validation.errors.filter((error) =>
          terms.some((term) => error.toLocaleLowerCase("pt-BR").includes(term)),
        )
      : [];

  const raceChoiceFields = Object.entries(selectedRace?.choices || {}).filter(
    ([id]) => !["versatile", "deformity", "origin"].includes(id),
  );

  function renderRaceChoice(choiceId, allowedValues) {
    if (choiceId === "posthumousMemory") {
      const selected = draft.raceSelections.posthumousMemory || {};
      return (
        <div className={styles.fieldGrid} key={choiceId}>
          <label className={styles.field}>
            <span>Memória Póstuma</span>
            <select
              value={selected.type || ""}
              onChange={(event) =>
                updateNested("raceSelections", choiceId, {
                  type: event.target.value,
                })
              }
            >
              <option value="">Selecione o benefício</option>
              <option value="trained-skill">Perícia treinada</option>
              <option value="general-power">Poder geral</option>
              <option value="humanoid-race-feature">
                Habilidade de raça humanoide
              </option>
            </select>
          </label>
          {selected.type === "trained-skill" && (
            <>
              <label className={styles.field}>
                <span>Perícia</span>
                <select
                  value={selected.id || ""}
                  onChange={(event) =>
                    updateNested("raceSelections", choiceId, {
                      ...selected,
                      id: event.target.value,
                    })
                  }
                >
                  <option value="">Selecione</option>
                  {skillOptions.map((skill) => (
                    <option
                      value={skill.id}
                      key={skill.id}
                      disabled={getUnavailableSkillIds(
                        "posthumousMemory",
                      ).includes(skill.id)}
                    >
                      {skill.name}
                    </option>
                  ))}
                </select>
              </label>
              {renderSkillSpecializations(
                "posthumousMemory",
                selected.type === "trained-skill" ? [selected.id] : [],
              )}
            </>
          )}
          {selected.type === "general-power" && (
            <div className={styles.field}>
              <span>Poder geral</span>
              <PowerChoiceList
                name="Poder geral da Memória Póstuma"
                options={getPowerOptions(powerOptions, "posthumousMemoryPower")}
                selected={selected.id || ""}
                onChange={(id) =>
                  updateNested("raceSelections", choiceId, {
                    ...selected,
                    id,
                  })
                }
                emptyLabel="Selecione um poder"
              />
            </div>
          )}
          {selected.type === "humanoid-race-feature" && (
            <label className={styles.field}>
              <span>Raça humanoide</span>
              <select
                value={selected.raceId || ""}
                onChange={(event) =>
                  updateNested("raceSelections", choiceId, {
                    ...selected,
                    raceId: event.target.value,
                  })
                }
              >
                <option value="">Selecione</option>
                {Object.values(races)
                  .filter((race) => race.id !== "golem" && race.id !== "osteon")
                  .map((race) => (
                    <option value={race.id} key={race.id}>
                      {race.name}
                    </option>
                  ))}
              </select>
            </label>
          )}
        </div>
      );
    }

    if (choiceId === "mysticTattoo") {
      return (
        <label className={styles.field} key={choiceId}>
          <span>Tatuagem Mística — magia de 1º círculo</span>
          <select
            value={draft.raceSelections[choiceId] || ""}
            onChange={(event) =>
              updateNested("raceSelections", choiceId, event.target.value)
            }
          >
            <option value="">Selecione uma magia</option>
            {spells
              .filter((spell) => spell.circle === 1)
              .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
              .map((spell) => (
                <option value={spell.id} key={spell.id}>
                  {spell.name}
                </option>
              ))}
          </select>
        </label>
      );
    }

    if (choiceId === "generalPower") {
      return (
        <div className={styles.field} key={choiceId}>
          <span>Propósito de Criação — poder geral</span>
          <PowerChoiceList
            name="Poder geral de Propósito de Criação"
            options={getPowerOptions(powerOptions, "generalPower")}
            selected={draft.raceSelections[choiceId] || ""}
            onChange={(id) => updateNested("raceSelections", choiceId, id)}
            emptyLabel="Selecione um poder"
          />
        </div>
      );
    }

    if (Array.isArray(allowedValues)) {
      const isPair = ["songOfTheSeas", "faerieMagic"].includes(choiceId);
      if (isPair) {
        return (
          <div className={styles.fieldGrid} key={choiceId}>
            {[0, 1].map((index) => (
              <label className={styles.field} key={index}>
                <span>
                  {choiceId === "songOfTheSeas"
                    ? "Canto dos Mares"
                    : "Magia das Fadas"}{" "}
                  — magia {index + 1}
                </span>
                <select
                  value={(draft.raceSelections[choiceId] || [])[index] || ""}
                  onChange={(event) => {
                    const current = [...(draft.raceSelections[choiceId] || [])];
                    current[index] = event.target.value;
                    updateNested("raceSelections", choiceId, current);
                  }}
                >
                  <option value="">Selecione</option>
                  {allowedValues.map((value) => (
                    <option value={value} key={value}>
                      {labelForId(value)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        );
      }

      return (
        <label className={styles.field} key={choiceId}>
          <span>{labelForId(choiceId)}</span>
          <select
            value={draft.raceSelections[choiceId] || ""}
            onChange={(event) =>
              updateNested("raceSelections", choiceId, event.target.value)
            }
          >
            <option value="">Selecione</option>
            {allowedValues.map((value) => (
              <option value={value} key={value}>
                {labelForId(value)}
              </option>
            ))}
          </select>
        </label>
      );
    }

    return null;
  }

  const summaryAttributes =
    progressionSummary?.effectiveAttributes || validation.attributes;
  const summaryHitPoints =
    progressionSummary?.stats?.maximumHitPoints ??
    validation.derivedStats?.maximumHitPoints;
  const summaryMana =
    progressionSummary?.stats?.maximumMana ??
    validation.derivedStats?.maximumMana;
  const summaryDefense =
    progressionSummary?.stats?.defense ?? validation.derivedStats?.defense;
  const summaryLevel = progressionSummary?.characterLevel || 1;
  const summaryClassLabel = progressionSummary?.classLevels
    ? Object.entries(progressionSummary.classLevels)
        .map(
          ([classId, level]) => `${classes[classId]?.name || classId} ${level}`,
        )
        .join(" / ")
    : selectedClass?.name || "Classe";
  const summarySkillRows = skillSummaryRows.map((skill) => {
    const skillId = skill.id.startsWith("craft-") ? "craft" : skill.id;
    return {
      ...skill,
      trained:
        progressionSummary?.trainedSkills?.includes(skillId) ?? skill.trained,
      score: progressionSummary?.skillScores?.[skillId] ?? skill.score,
    };
  });
  const progressionClassFeatureNames = progressionSummary?.classFeaturesByLevel
    ?.flatMap(({ features }) => features)
    .map((id) => featureLabels[id] || labelForId(id));
  const summaryClassFeatureNames =
    progressionClassFeatureNames?.length > 0
      ? [...new Set(progressionClassFeatureNames)]
      : classFeatureNames;
  const progressionPowerNames = (progressionSummary?.powerChoices || []).map(
    ({ id, classId }) =>
      generalPowers[id]?.name ||
      tormentaPowers[id]?.name ||
      grantedPowers[id]?.name ||
      originPowers[id]?.name ||
      classPowers[classId]?.find((power) => power.id === id)?.name ||
      id,
  );
  const summaryPowerNames = [
    ...selectedPowerNames,
    ...progressionPowerNames.filter(
      (name) => name && !selectedPowerNames.includes(name),
    ),
  ];

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>
          Tormenta20 · Edição Jogo do Ano v1.2
        </span>
        <h1>Criação de personagem</h1>
        <p>
          Escolha sua origem, defina seus atributos e prepare-se para escrever
          seu nome em Arton. Os valores derivados são calculados pelo motor de
          regras.
        </p>
      </header>

      <form className={styles.layout} onSubmit={handleSubmit}>
        <div className={styles.formColumn}>
          {hasStarted && (
            <section
              className={
                validation.valid ? styles.liveSuccess : styles.liveValidation
              }
              aria-live="polite"
            >
              <strong>
                {validation.valid
                  ? "Ficha consistente até aqui"
                  : validation.errors.length +
                    " pendência(s) na criação da ficha"}
              </strong>
              {!validation.valid && (
                <p>
                  Os avisos específicos aparecem abaixo dos campos que precisam
                  de atenção.
                </p>
              )}
            </section>
          )}
          <section className={styles.section}>
            <div className={styles.sectionTitle}>
              <span className={styles.step}>01</span>
              <div>
                <h2>Identidade</h2>
                <p>O primeiro passo de toda grande história.</p>
              </div>
            </div>
            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                <span>Nome do personagem</span>
                <input
                  value={draft.name}
                  onChange={(event) => updateDraft("name", event.target.value)}
                  placeholder="Como será conhecido em Arton?"
                  maxLength={80}
                  aria-invalid={getFieldErrors("nome do personagem").length > 0}
                />
                <FieldError id="character-name-error">
                  {getFieldErrors("nome do personagem")[0]}
                </FieldError>
              </label>
              <label className={styles.field}>
                <span>Gênero (para restrições de devoção)</span>
                <select
                  value={draft.gender}
                  onChange={(event) =>
                    updateDraft("gender", event.target.value)
                  }
                >
                  <option value="">Não informado</option>
                  <option value="male">Masculino</option>
                  <option value="female">Feminino</option>
                  <option value="other">Outro / não binário</option>
                </select>
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionTitle}>
              <span className={styles.step}>02</span>
              <div>
                <h2>Raça, classe e origem</h2>
                <p>Defina de onde veio e como enfrentará o mundo.</p>
              </div>
            </div>
            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                <span>Raça</span>
                <select
                  value={draft.raceId}
                  onChange={(event) => handleRaceChange(event.target.value)}
                >
                  {Object.values(races)
                    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
                    .map((race) => (
                      <option value={race.id} key={race.id}>
                        {race.name}
                      </option>
                    ))}
                </select>
                <FieldError id="race-selection-error">
                  {getFieldErrors("escolha uma raça").join(" ")}
                </FieldError>
              </label>
              <label className={styles.field}>
                <span>Classe</span>
                <select
                  value={draft.classId}
                  onChange={(event) => handleClassChange(event.target.value)}
                >
                  {sortedOptions(classes).map((characterClass) => (
                    <option value={characterClass.id} key={characterClass.id}>
                      {characterClass.name}
                    </option>
                  ))}
                </select>
              </label>
              {draft.raceId !== "golem" && (
                <label className={styles.field}>
                  <span>Origem</span>
                  <select
                    value={draft.originId}
                    onChange={(event) => handleOriginChange(event.target.value)}
                  >
                    <option value="">Selecione uma origem</option>
                    {[...origins]
                      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
                      .map((origin) => (
                        <option value={origin.id} key={origin.id}>
                          {origin.name}
                        </option>
                      ))}
                  </select>
                  <FieldError id="origin-selection-error">
                    {getFieldErrors("escolha uma origem").join(" ")}
                  </FieldError>
                </label>
              )}
              {draft.classId === "arcanist" && (
                <label className={styles.field}>
                  <span>Caminho do Arcanista</span>
                  <select
                    value={draft.classChoices.magicPath || ""}
                    onChange={(event) =>
                      updateNested(
                        "classChoices",
                        "magicPath",
                        event.target.value,
                      )
                    }
                  >
                    <option value="">Selecione o caminho</option>
                    {Object.entries(ARCANIST_PATH_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <FieldError id="arcanist-path-error">
                    {getFieldErrors("caminho").join(" ")}
                  </FieldError>
                </label>
              )}
            </div>

            {draft.classId === "rogue" && (
              <div className={styles.subsection}>
                <h3>Especialista</h3>
                <p className={styles.helper}>
                  Escolha{" "}
                  {Math.max(1, validation.attributes?.intelligence || 0)}{" "}
                  perícia(s) nas quais o personagem já seja treinado.
                </p>
                <ToggleList
                  name="Perícias de Especialista"
                  options={skillOptions
                    .filter(({ id }) =>
                      (validation.trainedSkills || []).includes(id),
                    )
                    .map(({ id, name }) => ({ id, name }))}
                  selected={draft.classFeatureChoices?.specialistSkillIds || []}
                  maxSelection={Math.max(
                    1,
                    validation.attributes?.intelligence || 0,
                  )}
                  onToggle={(id) =>
                    toggleClassFeatureArray("specialistSkillIds", id)
                  }
                />
                <FieldError id="initial-specialist-error">
                  {getFieldErrors("especialista").join(" ")}
                </FieldError>
              </div>
            )}

            {draft.classId === "inventor" && (
              <div className={styles.subsection}>
                <h3>Protótipo inicial</h3>
                <label className={styles.field}>
                  <span>Tipo de protótipo</span>
                  <select
                    value={draft.classFeatureChoices?.prototype?.type || ""}
                    onChange={(event) => {
                      const type = event.target.value;
                      updateClassFeatureChoice("prototype", {
                        type,
                        description: "",
                        items:
                          type === "alchemical-items"
                            ? Array.from({ length: 10 }, () => ({
                                name: "",
                                price: "",
                              }))
                            : [],
                      });
                    }}
                  >
                    <option value="">Selecione o protótipo</option>
                    <option value="superior-item">Um item superior</option>
                    <option value="alchemical-items">
                      Dez itens alquímicos (até T$ 500)
                    </option>
                  </select>
                  <FieldError id="initial-prototype-type-error">
                    {getFieldErrors("escolha o tipo de protótipo").join(" ")}
                  </FieldError>
                </label>
                {draft.classFeatureChoices?.prototype?.type ===
                  "superior-item" && (
                  <label className={styles.field}>
                    <span>Item superior escolhido</span>
                    <input
                      value={
                        draft.classFeatureChoices.prototype.description || ""
                      }
                      onChange={(event) =>
                        updateClassFeatureChoice("prototype", {
                          ...draft.classFeatureChoices.prototype,
                          description: event.target.value,
                        })
                      }
                      placeholder="Descreva o item superior"
                    />
                    <FieldError id="initial-prototype-description-error">
                      {getFieldErrors("item superior").join(" ")}
                    </FieldError>
                  </label>
                )}
                {draft.classFeatureChoices?.prototype?.type ===
                  "alchemical-items" && (
                  <div className={styles.subsection}>
                    <strong>Itens alquímicos (10)</strong>
                    {Array.from({ length: 10 }, (_, itemIndex) => {
                      const item =
                        draft.classFeatureChoices.prototype.items?.[
                          itemIndex
                        ] || {};
                      return (
                        <div className={styles.fieldGrid} key={itemIndex}>
                          <label className={styles.field}>
                            <span>Item {itemIndex + 1}</span>
                            <input
                              value={item.name || ""}
                              onChange={(event) =>
                                updatePrototypeItem(
                                  itemIndex,
                                  "name",
                                  event.target.value,
                                )
                              }
                              placeholder="Nome do item"
                            />
                          </label>
                          <label className={styles.field}>
                            <span>Preço em T$</span>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={item.price || ""}
                              onChange={(event) =>
                                updatePrototypeItem(
                                  itemIndex,
                                  "price",
                                  event.target.value,
                                )
                              }
                              placeholder="Preço"
                            />
                          </label>
                        </div>
                      );
                    })}
                    <FieldError id="initial-prototype-items-error">
                      {getFieldErrors("protótipo alquímico", "t$ 500").join(
                        " ",
                      )}
                    </FieldError>
                  </div>
                )}
              </div>
            )}

            {SPELLCASTING_CLASS_IDS.includes(draft.classId) && (
              <section className={styles.subsection}>
                <h3>Conjuração e magias iniciais</h3>
                <p className={styles.helper}>
                  As escolas e as magias conhecidas são definidas durante a
                  criação do personagem.
                </p>

                {["bard", "druid"].includes(draft.classId) && (
                  <>
                    <ToggleList
                      name="Escolas de magia"
                      options={spellSchoolOptions.map(([id, name]) => ({
                        id,
                        name,
                      }))}
                      selected={
                        draft.selectedSchoolsByClass?.[draft.classId] || []
                      }
                      maxSelection={3}
                      onToggle={updateSelectedSchool}
                    />
                    <FieldError id="initial-magic-schools-error">
                      {hasStarted &&
                      (draft.selectedSchoolsByClass?.[draft.classId] || [])
                        .length !== 3
                        ? "Escolha exatamente três escolas de magia."
                        : ""}
                    </FieldError>
                  </>
                )}

                {draft.classId === "arcanist" &&
                  !draft.classChoices.magicPath && (
                    <p className={styles.helper}>
                      Selecione o caminho do Arcanista para liberar as escolhas
                      de magias iniciais.
                    </p>
                  )}

                {initialSpellcastingProgress && (
                  <>
                    <p className={styles.helper}>
                      {initialSpellcastingProgress.knownSpells} magias
                      conhecidas · círculo máximo{" "}
                      {initialSpellcastingProgress.maximumCircle}
                    </p>
                    <div className={styles.fieldGrid}>
                      {Array.from(
                        { length: initialSpellcastingProgress.knownSpells },
                        (_, index) => {
                          const selectedSpells =
                            draft.knownSpellsByClass?.[draft.classId] || [];
                          const selectedSpell = selectedSpells[index] || "";
                          const availableSpells = spells.filter(
                            (spell) =>
                              spell.type === initialSpellcastingProgress.type &&
                              spell.circle <=
                                initialSpellcastingProgress.maximumCircle &&
                              (!initialSpellcastingProgress.selectedSchools
                                .length ||
                                initialSpellcastingProgress.selectedSchools.includes(
                                  spell.school,
                                )),
                          );

                          return (
                            <label className={styles.field} key={index}>
                              <span>Magia conhecida {index + 1}</span>
                              <select
                                value={selectedSpell}
                                onChange={(event) =>
                                  updateSpellSelection(
                                    "knownSpellsByClass",
                                    draft.classId,
                                    index,
                                    event.target.value,
                                  )
                                }
                              >
                                <option value="">Selecione uma magia</option>
                                {availableSpells.map((spell) => (
                                  <option
                                    key={spell.id}
                                    value={spell.id}
                                    disabled={
                                      selectedSpells.includes(spell.id) &&
                                      selectedSpell !== spell.id
                                    }
                                  >
                                    {spell.name} ({spell.circle}º círculo)
                                  </option>
                                ))}
                              </select>
                              <FieldError id={"initial-known-spell-" + index}>
                                {hasStarted && !selectedSpell
                                  ? "Escolha uma magia para este espaço."
                                  : ""}
                              </FieldError>
                            </label>
                          );
                        },
                      )}
                    </div>
                  </>
                )}
              </section>
            )}

            {selectedRace?.flexibleBonuses && (
              <div className={styles.subsection}>
                <h3>Bônus flexíveis de atributo</h3>
                <p className={styles.helper}>
                  Escolha {selectedRace.flexibleBonuses.count} atributos
                  diferentes para receber +1.
                </p>
                <ToggleList
                  name="Atributos flexíveis"
                  options={selectedRace.flexibleBonuses.allowedAttributes.map(
                    (id) => ({ id, name: ATTRIBUTE_LABELS[id] }),
                  )}
                  selected={draft.flexibleAttributes}
                  maxSelection={selectedRace.flexibleBonuses.count}
                  onToggle={(id) => toggleArrayValue("flexibleAttributes", id)}
                />
                <FieldError id="flexible-attributes-error">
                  {getFieldErrors("bônus racial", "atributos escolhidos").join(
                    " ",
                  )}
                </FieldError>
              </div>
            )}

            {draft.raceId === "human" && (
              <div className={styles.subsection}>
                <h3>Versátil</h3>
                <p className={styles.helper}>
                  Escolha duas perícias ou uma perícia e um poder geral.
                </p>
                <ToggleList
                  name="Perícias de Versátil"
                  options={skillOptions}
                  selected={draft.versatilitySkills}
                  disabledIds={getUnavailableSkillIds("versatilitySkills")}
                  maxSelection={draft.versatilityPower ? 1 : 2}
                  onToggle={(id) => toggleArrayValue("versatilitySkills", id)}
                />
                {renderSkillSpecializations(
                  "versatilitySkills",
                  draft.versatilitySkills,
                )}
                <div className={styles.field}>
                  <span>Trocar uma perícia por poder geral (opcional)</span>
                  <PowerChoiceList
                    name="Poder geral de Versátil"
                    options={getPowerOptions(powerOptions, "versatilityPower")}
                    selected={draft.versatilityPower}
                    onChange={(id) => updateDraft("versatilityPower", id)}
                    disabled={draft.versatilitySkills.length >= 2}
                  />
                </div>
              </div>
            )}

            {draft.raceId === "lefou" && (
              <div className={styles.subsection}>
                <h3>Deformidade</h3>
                <p className={styles.helper}>
                  Escolha duas perícias ou troque um bônus por um poder da
                  Tormenta.
                </p>
                <ToggleList
                  name="Perícias da Deformidade"
                  options={skillOptions}
                  selected={draft.deformitySkills}
                  disabledIds={getUnavailableSkillIds("deformitySkills")}
                  maxSelection={draft.deformityPower ? 1 : 2}
                  onToggle={(id) => toggleArrayValue("deformitySkills", id)}
                />
                {renderSkillSpecializations(
                  "deformitySkills",
                  draft.deformitySkills,
                )}
                <div className={styles.field}>
                  <span>Trocar um bônus por poder da Tormenta (opcional)</span>
                  <PowerChoiceList
                    name="Poder da Tormenta de Deformidade"
                    options={getPowerOptions(
                      tormentaPowerOptions,
                      "deformityPower",
                    )}
                    selected={draft.deformityPower}
                    onChange={(id) => updateDraft("deformityPower", id)}
                    disabled={draft.deformitySkills.length >= 2}
                  />
                </div>
              </div>
            )}

            {draft.raceId === "kliren" && (
              <div className={styles.subsection}>
                <h3>Vanguardista</h3>
                <p className={styles.helper}>
                  Escolha uma especialização de Ofício para receber +2 nos
                  testes dessa especialidade.
                </p>
                <label className={styles.field}>
                  <span>Especialização de Ofício</span>
                  <input
                    value={
                      draft.raceSelections.vanguardCraftSpecialization || ""
                    }
                    onChange={(event) =>
                      updateNested(
                        "raceSelections",
                        "vanguardCraftSpecialization",
                        event.target.value,
                      )
                    }
                    placeholder="Ex.: Armeiro, Alquimista, Mineiro..."
                    maxLength={60}
                  />
                </label>
                <FieldError id="kliren-craft-specialization-error">
                  {getFieldErrors(
                    "especialização de ofício para vanguardista",
                  ).join(" ")}
                </FieldError>
              </div>
            )}

            {(selectedRace?.traits?.bonusTrainedSkillCount || 0) > 0 && (
              <div className={styles.subsection}>
                <h3>Perícia adicional da raça</h3>
                <p className={styles.helper}>
                  Esta raça concede {selectedRace.traits.bonusTrainedSkillCount}{" "}
                  perícia(s) treinada(s) adicional(is).
                </p>
                <ToggleList
                  name="Perícias adicionais da raça"
                  options={skillOptions}
                  selected={draft.racialSkills}
                  disabledIds={getUnavailableSkillIds("racialSkills")}
                  maxSelection={selectedRace.traits.bonusTrainedSkillCount}
                  onToggle={(id) => toggleArrayValue("racialSkills", id)}
                />
                {renderSkillSpecializations("racialSkills", draft.racialSkills)}
                <FieldError id="racial-skills-error">
                  {getFieldErrors(
                    "perícia(s) adicional(is) concedida(s)",
                    "perícias raciais",
                  ).join(" ")}
                </FieldError>
              </div>
            )}

            {raceChoiceFields.length > 0 && (
              <div className={styles.subsection}>
                <h3>Escolhas raciais</h3>
                <div className={styles.fieldGrid}>
                  {raceChoiceFields.map(([choiceId, values]) =>
                    renderRaceChoice(choiceId, values),
                  )}
                </div>
              </div>
            )}
            <FieldError id="race-choices-error">
              {getFieldErrors(
                "memória póstuma",
                "tatuagem mística",
                "poder geral válido",
                "habilidade racial",
                "perícias escolhidas",
                "magias escolhidas",
                "ao trocar uma perícia",
                "poder(es) selecionado(s) mais de uma vez",
              ).join(" ")}
            </FieldError>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionTitle}>
              <span className={styles.step}>03</span>
              <div>
                <h2>Atributos</h2>
                <p>
                  {draft.attributeMethod === "point-buy"
                    ? "Distribua os 10 pontos da compra de atributos."
                    : "Distribua os modificadores obtidos nas rolagens."}
                </p>
              </div>
            </div>
            <label className={styles.field}>
              <span>Método de distribuição</span>
              <select
                value={draft.attributeMethod}
                onChange={(event) =>
                  handleAttributeMethodChange(event.target.value)
                }
              >
                <option value="point-buy">Compra de pontos</option>
                <option value="roll">Rolagem de atributos</option>
              </select>
            </label>
            {draft.attributeMethod === "point-buy" ? (
              <div className={styles.pointBuy}>
                <div>
                  <span>Pontos utilizados</span>
                  <strong>{pointsSpent} / 10</strong>
                </div>
                <div>
                  <span>Saldo</span>
                  <strong
                    className={remainingPoints < 0 ? styles.negative : ""}
                  >
                    {remainingPoints}
                  </strong>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.rollControls}>
                  <button
                    type="button"
                    className={styles.rollButton}
                    onClick={handleRollAttributes}
                  >
                    <i className="fa-solid fa-dice" aria-hidden="true" />
                    Fazer rolagens
                  </button>
                  {sortedRollResults.length > 0 && (
                    <div className={styles.rolledResults}>
                      <strong>Resultados — maior para menor</strong>
                      <div className={styles.rolledValues}>
                        {sortedRollResults.map((result) => (
                          <span className={styles.rolledValue} key={result.id}>
                            <strong>
                              {result.modifier > 0 ? "+" : ""}
                              {result.modifier}
                            </strong>
                            <small>4d6: {result.roll}</small>
                            {result.rerolls > 0 && <small>Re-rolado</small>}
                          </span>
                        ))}
                      </div>
                      <p>
                        Soma dos modificadores:{" "}
                        <strong>
                          {sortedRollResults.reduce(
                            (sum, result) => sum + result.modifier,
                            0,
                          )}
                        </strong>
                        . Distribua cada resultado uma única vez.
                      </p>
                    </div>
                  )}
                </div>
                <p className={styles.helper}>
                  Role 4d6, descarte o menor dado e some os três restantes. O
                  sistema repete a menor rolagem até a soma dos modificadores
                  atingir pelo menos 6.
                </p>
              </>
            )}
            <div className={styles.attributeGrid}>
              {ATTRIBUTE_IDS.map((attribute) => {
                const assignedId =
                  draft.rolledAttributeAssignments?.[attribute] || "";
                const unavailableIds = new Set(
                  Object.entries(draft.rolledAttributeAssignments || {})
                    .filter(
                      ([assignedAttribute]) => assignedAttribute !== attribute,
                    )
                    .map(([, resultId]) => resultId)
                    .filter(Boolean),
                );

                return (
                  <label className={styles.attribute} key={attribute}>
                    <span>{ATTRIBUTE_LABELS[attribute]}</span>
                    {draft.attributeMethod === "point-buy" ? (
                      <select
                        value={draft.baseAttributes[attribute]}
                        onChange={(event) =>
                          updateNested(
                            "baseAttributes",
                            attribute,
                            Number(event.target.value),
                          )
                        }
                      >
                        {attributeValues.map((value) => (
                          <option value={value} key={value}>
                            {value > 0 ? "+" : ""}
                            {value} ({ATTRIBUTE_POINT_BUY_COSTS[value]} pt)
                          </option>
                        ))}
                      </select>
                    ) : (
                      <select
                        value={assignedId}
                        disabled={sortedRollResults.length === 0}
                        onChange={(event) =>
                          handleRolledAttributeAssignment(
                            attribute,
                            event.target.value,
                          )
                        }
                      >
                        <option value="">Selecione um resultado</option>
                        {sortedRollResults.map((result) => (
                          <option
                            value={result.id}
                            key={result.id}
                            disabled={
                              unavailableIds.has(result.id) &&
                              result.id !== assignedId
                            }
                          >
                            {result.modifier > 0 ? "+" : ""}
                            {result.modifier} (rolagem {result.roll})
                          </option>
                        ))}
                      </select>
                    )}
                    <small>
                      Final:{" "}
                      {validation.attributes
                        ? (validation.attributes[attribute] > 0 ? "+" : "") +
                          validation.attributes[attribute]
                        : "—"}
                    </small>
                  </label>
                );
              })}
            </div>
            <FieldError id="attributes-error">
              {getFieldErrors("pontos disponíveis", "distribuição", "atributo")
                .filter(
                  (error) =>
                    !error
                      .toLocaleLowerCase("pt-BR")
                      .includes("bônus racial") &&
                    !error
                      .toLocaleLowerCase("pt-BR")
                      .includes("atributos escolhidos"),
                )
                .join(" ")}
            </FieldError>
            <p className={styles.helper}>
              Os modificadores raciais e as escolhas flexíveis são aplicados
              automaticamente após a distribuição.
            </p>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionTitle}>
              <span className={styles.step}>04</span>
              <div>
                <h2>Perícias</h2>
                <p>
                  Treinamentos da classe e perícias adicionais por Inteligência.
                </p>
              </div>
            </div>
            <div className={styles.subsection}>
              <h3>Perícias fixas da classe</h3>
              <div className={styles.pillList}>
                {fixedSkills.map((id) => (
                  <span className={styles.pill} key={id}>
                    {skills[id]?.name || labelForId(id)}
                  </span>
                ))}
              </div>
              {renderSkillSpecializations("fixedClassSkills", fixedSkills)}
              <p className={styles.helper}>
                Os poderes específicos da classe são escolhas de evolução. Esta
                ficha inicial representa o 1º nível, antes dessas escolhas.
              </p>
              {classSkillRules?.chooseGroups?.map((group, index) => {
                const unavailableGroupSkills = getUnavailableSkillIds(
                  "classSkillGroupSelections",
                );

                return (
                  <fieldset className={styles.skillChoiceGroup} key={index}>
                    <legend>
                      Perícia obrigatória {index + 1} — escolha uma opção
                    </legend>
                    <div className={styles.radioGroup}>
                      {group.map((id) => (
                        <label key={id}>
                          <input
                            type="radio"
                            name={`class-skill-group-${index}`}
                            value={id}
                            checked={
                              draft.classSkillGroupSelections?.[index] === id
                            }
                            disabled={unavailableGroupSkills.includes(id)}
                            onChange={() =>
                              updateNested(
                                "classSkillGroupSelections",
                                index,
                                id,
                              )
                            }
                          />
                          {skills[id]?.name || labelForId(id)}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
              <FieldError id="class-skill-groups-error">
                {getFieldErrors("grupo obrigatório").join(" ")}
              </FieldError>
              <h3>
                Perícias adicionais da classe ({draft.classSkills.length}/
                {expectedClassSkills})
              </h3>
              <ToggleList
                name="Perícias da classe"
                options={(classSkillRules?.chooseFrom || []).map((id) => ({
                  id,
                  name: skills[id]?.name || labelForId(id),
                }))}
                selected={draft.classSkills}
                disabledIds={[
                  ...getUnavailableSkillIds("classSkills"),
                  ...(classSkillRules?.chooseGroups || []).flatMap(
                    (group, index) => {
                      const groupSelection =
                        draft.classSkillGroupSelections?.[index];

                      if (groupSelection) {
                        return [];
                      }

                      const selectedGroupSkill = group.find((id) =>
                        draft.classSkills.includes(id),
                      );

                      return selectedGroupSkill
                        ? group.filter((id) => id !== selectedGroupSkill)
                        : [];
                    },
                  ),
                ]}
                maxSelection={expectedClassSkills}
                onToggle={(id) => toggleArrayValue("classSkills", id)}
              />
              {renderSkillSpecializations("classSkills", draft.classSkills)}
              <FieldError id="class-skills-error">
                {getFieldErrors(
                  "perícia(s) entre as opções da classe",
                  "perícia(s) adicionais de inteligência",
                  "perícia(s) selecionada(s) mais de uma vez",
                ).join(" ")}
              </FieldError>
              <h3>
                Perícias adicionais por Inteligência (
                {draft.intelligenceSkills.length}/{intelligenceCount})
              </h3>
              {intelligenceCount > 0 ? (
                <>
                  <ToggleList
                    name="Perícias de Inteligência"
                    options={intelligenceOptions}
                    selected={draft.intelligenceSkills}
                    disabledIds={getUnavailableSkillIds("intelligenceSkills")}
                    maxSelection={intelligenceCount}
                    onToggle={(id) =>
                      toggleArrayValue("intelligenceSkills", id)
                    }
                  />
                  {renderSkillSpecializations(
                    "intelligenceSkills",
                    draft.intelligenceSkills,
                  )}
                  <FieldError id="intelligence-skills-error">
                    {getFieldErrors("inteligência concede").join(" ")}
                  </FieldError>
                </>
              ) : (
                <p className={styles.helper}>
                  O modificador final de Inteligência não concede perícias
                  adicionais.
                </p>
              )}
            </div>
          </section>

          {selectedOrigin && draft.raceId !== "golem" && (
            <section className={styles.section}>
              <div className={styles.sectionTitle}>
                <span className={styles.step}>05</span>
                <div>
                  <h2>Benefícios da origem</h2>
                  <p>
                    Escolha dois benefícios entre as opções concedidas pela
                    origem.
                  </p>
                </div>
              </div>
              {draft.originId === "amnesiac" ? (
                <div className={styles.fieldGrid}>
                  <label className={styles.field}>
                    <span>Perícia definida pelo mestre</span>
                    <select
                      value={
                        draft.originSpecialSelections.gameMasterSkill || ""
                      }
                      onChange={(event) =>
                        updateNested(
                          "originSpecialSelections",
                          "gameMasterSkill",
                          event.target.value,
                        )
                      }
                    >
                      <option value="">Selecione</option>
                      {skillOptions.map((skill) => (
                        <option
                          value={skill.id}
                          key={skill.id}
                          disabled={getUnavailableSkillIds(
                            "gameMasterSkill",
                          ).includes(skill.id)}
                        >
                          {skill.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {renderSkillSpecializations(
                    "gameMasterSkill",
                    draft.originSpecialSelections.gameMasterSkill === "craft"
                      ? [draft.originSpecialSelections.gameMasterSkill]
                      : [],
                  )}
                  <div className={styles.field}>
                    <span>Poder geral definido pelo mestre</span>
                    <PowerChoiceList
                      name="Poder geral do Amnésico"
                      options={getPowerOptions(powerOptions, "gameMasterPower")}
                      selected={
                        draft.originSpecialSelections.gameMasterPower || ""
                      }
                      onChange={(id) =>
                        updateNested(
                          "originSpecialSelections",
                          "gameMasterPower",
                          id,
                        )
                      }
                      emptyLabel="Selecione um poder"
                    />
                  </div>
                  <p className={styles.helper}>
                    O Amnésico recebe Lembranças Graduais automaticamente.
                  </p>
                </div>
              ) : (
                <>
                  <div className={styles.fieldGrid}>
                    <div>
                      <h3>Perícias da origem</h3>
                      <ToggleList
                        name="Perícias da origem"
                        options={selectedOrigin.skills.map((id) => ({
                          id,
                          name: skills[id]?.name || labelForId(id),
                        }))}
                        selected={draft.originSkills}
                        disabledIds={getUnavailableSkillIds("originSkills")}
                        maxSelection={
                          2 -
                          draft.originPowers.length -
                          Number(
                            Boolean(draft.originSpecialSelections.combatPower),
                          ) -
                          Number(
                            Boolean(
                              draft.originSpecialSelections.tormentaPower,
                            ),
                          )
                        }
                        onToggle={(id) => toggleArrayValue("originSkills", id)}
                      />
                      {renderSkillSpecializations(
                        "originSkills",
                        draft.originSkills,
                        selectedOrigin.specializations,
                      )}
                    </div>
                    <div>
                      <h3>Poderes da origem</h3>
                      <ToggleList
                        name="Poderes da origem"
                        options={getPowerOptions(
                          selectedOrigin.powers.map((id) => ({
                            id,
                            name:
                              originPowers[id]?.name ||
                              generalPowers[id]?.name ||
                              grantedPowers[id]?.name ||
                              labelForId(id),
                            requirements:
                              generalPowers[id]?.requirements ||
                              grantedPowers[id]?.requirements ||
                              {},
                            repeatable: getPowerRepeatable(id),
                          })),
                          "originPowers",
                        )}
                        selected={draft.originPowers}
                        disabledIds={getUnavailablePowerIds("originPowers")}
                        maxSelection={
                          2 -
                          draft.originSkills.length -
                          Number(
                            Boolean(draft.originSpecialSelections.combatPower),
                          ) -
                          Number(
                            Boolean(
                              draft.originSpecialSelections.tormentaPower,
                            ),
                          )
                        }
                        onToggle={(id, action) =>
                          toggleArrayValue("originPowers", id, action)
                        }
                      />
                      <FieldError id="origin-powers-error">
                        {getFieldErrors(
                          "poder(es) selecionado(s) mais de uma vez",
                          "não escolha o mesmo poder",
                        ).join(" ")}
                      </FieldError>
                    </div>
                  </div>

                  {selectedOrigin.specialChoices?.includes(
                    "one-combat-power",
                  ) && (
                    <div className={styles.field}>
                      <span>Poder de combate adicional (escolha especial)</span>
                      <PowerChoiceList
                        name="Poder de combate adicional da origem"
                        options={getPowerOptions(
                          powerOptions.filter(
                            (power) => power.category === "combat",
                          ),
                          "combatPower",
                        )}
                        selected={
                          draft.originSpecialSelections.combatPower || ""
                        }
                        onChange={(id) =>
                          updateNested(
                            "originSpecialSelections",
                            "combatPower",
                            id,
                          )
                        }
                        emptyLabel="Selecione um poder"
                      />
                    </div>
                  )}
                  {selectedOrigin.specialChoices?.includes(
                    "one-tormenta-power",
                  ) && (
                    <div className={styles.field}>
                      <span>
                        Poder da Tormenta adicional (escolha especial)
                      </span>
                      <PowerChoiceList
                        name="Poder da Tormenta adicional da origem"
                        options={getPowerOptions(
                          tormentaPowerOptions,
                          "tormentaPower",
                        )}
                        selected={
                          draft.originSpecialSelections.tormentaPower || ""
                        }
                        onChange={(id) =>
                          updateNested(
                            "originSpecialSelections",
                            "tormentaPower",
                            id,
                          )
                        }
                        emptyLabel="Selecione um poder"
                      />
                    </div>
                  )}
                </>
              )}
              <FieldError id="origin-benefits-error">
                {getFieldErrors(
                  "benefícios da origem",
                  "escolha exatamente dois benefícios",
                  "amnésico",
                  "poder(es) selecionado(s) mais de uma vez",
                ).join(" ")}
              </FieldError>
            </section>
          )}

          <section className={styles.section}>
            <div className={styles.sectionTitle}>
              <span className={styles.step}>06</span>
              <div>
                <h2>Devoção</h2>
                <p>Uma divindade pode conceder poderes e impor obrigações.</p>
              </div>
            </div>
            <label className={styles.field}>
              <span>Divindade</span>
              <select
                id="deity-select"
                value={draft.deityId}
                onChange={(event) => handleDeityChange(event.target.value)}
                aria-invalid={
                  getFieldErrors("divindade", "devoção", "paladino deve")
                    .length > 0
                }
              >
                <option value="">Sem devoção</option>
                {Object.values(deities)
                  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
                  .map((deity) => (
                    <option value={deity.id} key={deity.id}>
                      {deity.name}
                    </option>
                  ))}
              </select>
              <FieldError id="deity-error">
                {getFieldErrors("divindade", "devoção", "paladino deve").join(
                  " ",
                )}
              </FieldError>
            </label>
            {draft.classId === "paladin" && (
              <label
                className={
                  styles.switchOption +
                  (draft.worshipGood ? " " + styles.switchSelected : "")
                }
              >
                <input
                  type="checkbox"
                  role="switch"
                  checked={draft.worshipGood}
                  onChange={(event) => {
                    updateDraft("worshipGood", event.target.checked);
                    if (event.target.checked) {
                      updateDraft("deityId", "");
                      updateDraft("deityPowers", []);
                    }
                  }}
                />
                <span className={styles.switchTrack} aria-hidden="true" />
                <span>
                  Paladino do bem — cultuar a bondade e a justiça como um todo
                </span>
              </label>
            )}
            {draft.classId === "cleric" && (
              <label
                className={
                  styles.switchOption +
                  (draft.worshipPantheon ? " " + styles.switchSelected : "")
                }
              >
                <input
                  type="checkbox"
                  role="switch"
                  checked={draft.worshipPantheon}
                  onChange={(event) => {
                    updateDraft("worshipPantheon", event.target.checked);
                    if (event.target.checked) {
                      updateDraft("deityId", "");
                      updateDraft("deityPowers", []);
                    } else {
                      updateDraft("pantheonEnergy", "");
                    }
                  }}
                />
                <span className={styles.switchTrack} aria-hidden="true" />
                <span>Clérigo do Panteão — não recebe poderes concedidos</span>
              </label>
            )}
            {draft.classId === "cleric" && draft.worshipPantheon && (
              <>
                <p className={styles.helper}>
                  O Clérigo do Panteão não recebe poderes concedidos, usa a maça
                  como arma preferida e não pode usar armas cortantes ou
                  perfurantes.
                </p>
                <label className={styles.field}>
                  <span>Energia canalizada</span>
                  <select
                    value={draft.pantheonEnergy}
                    onChange={(event) =>
                      updateDraft("pantheonEnergy", event.target.value)
                    }
                  >
                    <option value="">Selecione a energia</option>
                    <option value="positive">Positiva</option>
                    <option value="negative">Negativa</option>
                  </select>
                </label>
              </>
            )}
            {selectedDeity?.specialDevoteeGroup === "duyshidakk" && (
              <label
                className={
                  styles.switchOption +
                  (draft.specialDevoteeGroup === "duyshidakk"
                    ? " " + styles.switchSelected
                    : "")
                }
              >
                <input
                  type="checkbox"
                  role="switch"
                  checked={draft.specialDevoteeGroup === "duyshidakk"}
                  onChange={(event) =>
                    updateDraft(
                      "specialDevoteeGroup",
                      event.target.checked ? "duyshidakk" : "",
                    )
                  }
                />
                <span className={styles.switchTrack} aria-hidden="true" />
                <span>Sou reconhecido como membro do povo Duyshidakk</span>
              </label>
            )}
            {selectedDeity?.restrictions?.clericMustHaveGivenBirth &&
              draft.classId === "cleric" && (
                <label
                  className={
                    styles.switchOption +
                    (draft.lenaClericHasGivenBirth
                      ? " " + styles.switchSelected
                      : "")
                  }
                >
                  <input
                    type="checkbox"
                    role="switch"
                    checked={Boolean(draft.lenaClericHasGivenBirth)}
                    onChange={(event) =>
                      updateDraft(
                        "lenaClericHasGivenBirth",
                        event.target.checked,
                      )
                    }
                  />
                  <span className={styles.switchTrack} aria-hidden="true" />
                  <span>A clériga já deu à luz ao menos uma vez</span>
                </label>
              )}
            {selectedDeity && (
              <div className={styles.subsection}>
                <p className={styles.helper}>
                  <strong>Obrigações e restrições:</strong>{" "}
                  {selectedDeity.obligationsAndRestrictions}
                </p>
                <h3>
                  Poderes concedidos ({draft.deityPowers.length}/
                  {deityPowerCount})
                </h3>
                <ToggleList
                  name="Poderes concedidos"
                  options={getPowerOptions(deityPowers, "deityPowers")}
                  selected={draft.deityPowers}
                  disabledIds={getUnavailablePowerIds("deityPowers")}
                  maxSelection={deityPowerCount}
                  onToggle={(id) => toggleArrayValue("deityPowers", id)}
                />
                <FieldError id="deity-powers-error">
                  {getFieldErrors(
                    "poder(es) concedido(s) pela divindade",
                    "poderes concedidos",
                  ).join(" ")}
                </FieldError>
              </div>
            )}
          </section>

          <section className={styles.section}>
            <div className={styles.sectionTitle}>
              <span className={styles.step}>07</span>
              <div>
                <h2>Equipamentos e carga</h2>
                <p>
                  Selecione armadura, escudo e itens transportados para
                  atualizar Defesa, perícias e deslocamento.
                </p>
              </div>
            </div>
            <EquipmentInventory
              value={draft.equipment}
              onChange={(equipment) => updateDraft("equipment", equipment)}
              onStartingEquipmentChange={updateStartingEquipment}
              onStartingEquipmentValidationChange={setOriginEquipmentValid}
              onOriginMoneyChange={setOriginMoneyBonus}
              originMoneyBonus={originMoneyBonus}
              classId={draft.classId}
              originId={draft.originId}
              summary={validation.equipmentLoad}
              movement={validation.derivedStats?.movement}
            />
            <div className={styles.subsection}>
              <h3>Dinheiro inicial</h3>
              <p className={styles.helper}>
                {progressionSummary?.characterLevel > 1
                  ? "Valor fixo da Tabela 3-1 para o nível atual. O valor é atualizado automaticamente ao subir ou descer de nível."
                  : "No 1º nível, role 4d6 e some os resultados para determinar o dinheiro inicial."}
              </p>
              {progressionSummary?.characterLevel === 1 ? (
                <div className={styles.actions}>
                  <button
                    type="button"
                    onClick={() =>
                      setInitialMoneyState({
                        level: 1,
                        value: rollInitialMoney(),
                      })
                    }
                  >
                    Rolar 4d6 T$
                  </button>
                  {initialMoney !== null && (
                    <strong>
                      Saldo inicial: T$ {initialMoney + originMoneyBonus}
                    </strong>
                  )}
                  {initialMoney === null && originMoneyBonus > 0 && (
                    <strong>Bônus de origem: T$ {originMoneyBonus}</strong>
                  )}
                </div>
              ) : (
                <label className={styles.field}>
                  <span>
                    Saldo inicial (T$ {(initialMoney ?? 0) + originMoneyBonus})
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={
                      initialMoney ??
                      initialMoneyByLevel[progressionSummary?.characterLevel] ??
                      ""
                    }
                    onChange={(event) =>
                      setInitialMoneyState({
                        level: currentCharacterLevel,
                        value: Math.max(0, Number(event.target.value) || 0),
                      })
                    }
                  />
                </label>
              )}
              {progressionSummary?.characterLevel === 1 &&
                initialMoney === null && (
                  <p className={styles.helper}>
                    Ao retornar ao 1º nível, o saldo é zerado para uma nova
                    rolagem de 4d6.
                  </p>
                )}
            </div>
          </section>

          <div className={styles.actions}>
            <button className={styles.submit} type="submit">
              Validar personagem
            </button>
            <button
              className={styles.reset}
              type="button"
              onClick={() => {
                setDraft(initialDraft);
                setSubmitted(false);
                setHasStarted(false);
                setInitialMoneyState(null);
                setOriginMoneyBonus(0);
                setOriginEquipmentValid(true);
              }}
            >
              Limpar ficha
            </button>
          </div>
        </div>

        <aside className={styles.sidebar}>
          <div className={styles.summary}>
            <span className={styles.summaryEyebrow}>Resumo da ficha</span>
            <h2>{draft.name.trim() || "Personagem sem nome"}</h2>
            <p>
              {selectedRace?.name || "Raça"} · {summaryClassLabel}
            </p>
            <div className={styles.statGrid}>
              <div>
                <span>Pontos de vida</span>
                <strong>{summaryHitPoints ?? "—"}</strong>
              </div>
              <div>
                <span>Pontos de mana</span>
                <strong>{summaryMana ?? "—"}</strong>
              </div>
              <div>
                <span>Defesa</span>
                <strong>{summaryDefense ?? "—"}</strong>
              </div>
              <div>
                <span>Carga</span>
                <strong>
                  {validation.equipmentLoad
                    ? `${validation.equipmentLoad.carriedSpaces}/${validation.equipmentLoad.carryingCapacity}`
                    : "—"}
                </strong>
              </div>
              <div>
                <span>Nível</span>
                <strong>{summaryLevel}</strong>
              </div>
            </div>
            <div className={styles.summaryDivider} />
            <h3>Atributos finais</h3>
            <ul className={styles.summaryAttributes}>
              {ATTRIBUTE_IDS.map((attribute) => (
                <li key={attribute}>
                  <span>{ATTRIBUTE_LABELS[attribute]}</span>
                  <strong>
                    {summaryAttributes
                      ? (summaryAttributes[attribute] > 0 ? "+" : "") +
                        summaryAttributes[attribute]
                      : "—"}
                  </strong>
                </li>
              ))}
            </ul>
            <div className={styles.summaryDivider} />
            <h3>Perícias</h3>
            <ul className={styles.summarySkillList}>
              {summarySkillRows.map((skill) => (
                <li key={skill.id}>
                  <span className={styles.summarySkillName}>
                    <input
                      type="checkbox"
                      checked={skill.trained}
                      disabled
                      readOnly
                      aria-label={
                        skill.trained
                          ? skill.name + " treinada"
                          : skill.name + " não treinada"
                      }
                    />
                    <span>
                      {skill.name}
                      {skill.trainedOnly && (
                        <span title="Exige treinamento"> ⭐</span>
                      )}
                      {skills[skill.id]?.armorPenalty && (
                        <span title="Sofre penalidade de armadura"> 🛡️</span>
                      )}
                    </span>
                  </span>
                  <strong>
                    {skill.score === null || skill.score === undefined
                      ? "—"
                      : (skill.score > 0 ? "+" : "") + skill.score}
                  </strong>
                </li>
              ))}
            </ul>
            <p className={styles.skillLegend}>
              ⭐ Exige treinamento · 🛡️ Sofre penalidade de armadura
            </p>
            <div className={styles.summaryDivider} />
            <h3>Habilidades raciais</h3>
            <ul className={styles.summaryPowerList}>
              {raceFeatureNames.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
            <div className={styles.summaryDivider} />
            <h3>Habilidades de classe</h3>
            <ul className={styles.summaryPowerList}>
              {summaryClassFeatureNames.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
            <div className={styles.summaryDivider} />
            <h3>Benefícios e poderes escolhidos</h3>
            {summaryPowerNames.length ? (
              <ul className={styles.summaryPowerList}>
                {summaryPowerNames.map((name, index) => (
                  <li key={`${name}-${index}`}>{name}</li>
                ))}
              </ul>
            ) : (
              <p className={styles.summarySkills}>
                Os benefícios escolhidos aparecerão aqui.
              </p>
            )}
            {draft.deityId && (
              <>
                <div className={styles.summaryDivider} />
                <h3>Devoção</h3>
                <p>{selectedDeity?.name}</p>
              </>
            )}
          </div>
          <div className={styles.rulesNote}>
            <strong>Regras aplicadas</strong>
            <p>
              Cálculos e requisitos são consultados no motor de regras da edição
              Jogo do Ano v1.3. A ficha inicial pode ser evoluída na seção de
              progressão logo abaixo.
            </p>
          </div>
        </aside>
      </form>

      <CharacterProgression
        key={draft.classId}
        draft={draft}
        creationValidation={validation}
        onSpellSelectionChange={updateSpellSelection}
        onSchoolSelectionChange={updateSchoolSelection}
        onDeityPowersChange={(powers) => updateDraft("deityPowers", powers)}
        onDevotionRestrictionChange={(key, value) => updateDraft(key, value)}
        onInitialFeatureChoiceChange={(key, value) =>
          updateNested("classFeatureChoices", key, value)
        }
        onProgressionSummaryChange={handleProgressionSummaryChange}
      />

      {submitted && (
        <section
          className={characterValid ? styles.success : styles.errors}
          aria-live="polite"
        >
          <h2>
            {characterValid
              ? "Criação inicial validada!"
              : "Há escolhas que precisam de atenção"}
          </h2>
          {characterValid ? (
            <p>
              A ficha de {draft.name} está consistente com as regras de criação
              verificadas. A persistência e a exportação serão tratadas em
              etapas posteriores.
            </p>
          ) : (
            <p>Corrija os avisos exibidos abaixo dos campos correspondentes.</p>
          )}
        </section>
      )}
    </main>
  );
}

export default CharacterCreator;

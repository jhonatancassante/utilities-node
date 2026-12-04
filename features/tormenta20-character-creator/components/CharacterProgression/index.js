import { useEffect, useMemo, useState } from "react";

import {
  getCharacterTier,
  validateCharacterProgression,
} from "../../lib/character-progression.js";
import PowerChoiceList from "../PowerChoiceList";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "../../lib/character-creation.js";
import {
  arcanistFamiliarOptions,
  barbarianTotems,
  classPowers,
  druidAnimalCompanionTypes,
  druidWildShapeForms,
  sorcererBloodlines,
} from "../../lib/rules-engine/data/class-powers.js";
import { deities } from "../../lib/rules-engine/data/deities.js";
import { grantedPowers } from "../../lib/rules-engine/data/granted-powers.js";
import { skills } from "../../lib/rules-engine/data/skills.js";
import { classes } from "../../lib/rules-engine/data/classes.js";
import { generalPowers } from "../../lib/rules-engine/data/general-powers.js";
import { spells } from "../../lib/rules-engine/data/spells.js";
import { tormentaPowers } from "../../lib/rules-engine/data/tormenta-powers.js";
import {
  canChooseDeity,
  evaluateRequirements,
  hasMutuallyExclusiveSelections,
} from "../../lib/rules-engine/choices.js";
import { evaluateClassPowerRequirements } from "../../lib/rules-engine/class-powers.js";
import { getSpellcastingProgress } from "../../lib/rules-engine/spellcasting.js";
import { getCharacterClassProgression } from "../../lib/rules-engine/progression.js";
import styles from "./CharacterProgression.module.css";

const classOptions = Object.values(classes).sort((a, b) =>
  a.name.localeCompare(b.name, "pt-BR"),
);

const powerCatalogs = {
  general: generalPowers,
  tormenta: tormentaPowers,
  class: classPowers,
};
const spellcastingClassIds = ["arcanist", "bard", "cleric", "druid"];
const hunterTerrainOptions = [
  ["aquatic", "Aquático"],
  ["arctic", "Ártico"],
  ["hill", "Colina"],
  ["desert", "Deserto"],
  ["forest", "Floresta"],
  ["mountain", "Montanha"],
  ["swamp", "Pântano"],
  ["plains", "Planície"],
  ["underground", "Subterrâneo"],
  ["urban", "Urbano"],
  ["tormenta", "Área de Tormenta"],
];
const proficiencyLabels = {
  "simple-weapons": "Armas Simples",
  "martial-weapons": "Armas Marciais",
  "exotic-weapons": "Armas Exóticas",
  firearms: "Armas de Fogo",
  "light-armor": "Armaduras Leves",
  "heavy-armor": "Armaduras Pesadas",
  shields: "Escudos",
};
export const classFeatureLabels = {
  "arcanist-path": "Caminho do Arcanista",
  spellcasting: "Magias",
  "spells-circle-1": "Magias de 1º círculo",
  "spells-circle-2": "Magias de 2º círculo",
  "spells-circle-3": "Magias de 3º círculo",
  "spells-circle-4": "Magias de 4º círculo",
  "spells-circle-5": "Magias de 5º círculo",
  "arcane-high-magic": "Alta Arcana",
  "rage-2": "Fúria +2",
  "rage-3": "Fúria +3",
  "rage-4": "Fúria +4",
  "rage-5": "Fúria +5",
  "wild-instinct-1": "Instinto Selvagem +1",
  "wild-instinct-2": "Instinto Selvagem +2",
  "wild-instinct-3": "Instinto Selvagem +3",
  "damage-reduction-2": "Redução de Dano 2",
  "damage-reduction-4": "Redução de Dano 4",
  "damage-reduction-6": "Redução de Dano 6",
  "damage-reduction-8": "Redução de Dano 8",
  "damage-reduction-10": "Redução de Dano 10",
  "titanic-rage": "Fúria Titânica",
  "inspiration-1": "Inspiração +1",
  "inspiration-2": "Inspiração +2",
  "inspiration-3": "Inspiração +3",
  "inspiration-4": "Inspiração +4",
  "inspiration-5": "Inspiração +5",
  eclectic: "Eclético",
  "complete-artist": "Artista Completo",
  audacity: "Audácia",
  insolence: "Insolência",
  evasion: "Evasão",
  "cunning-dodge-1": "Esquiva Sagaz +1",
  "cunning-dodge-2": "Esquiva Sagaz +2",
  "cunning-dodge-3": "Esquiva Sagaz +3",
  "cunning-dodge-4": "Esquiva Sagaz +4",
  "cunning-dodge-5": "Esquiva Sagaz +5",
  panache: "Panache",
  "improved-evasion": "Evasão Aprimorada",
  "nimb-luck": "Sorte de Nimb",
  "prey-mark-1d4": "Marca da Presa (+1d4)",
  "prey-mark-1d8": "Marca da Presa (+1d8)",
  "prey-mark-1d12": "Marca da Presa (+1d12)",
  "prey-mark-2d8": "Marca da Presa (+2d8)",
  "prey-mark-2d10": "Marca da Presa (+2d10)",
  tracker: "Rastreador",
  explorer: "Explorador",
  "explorer-path": "Caminho do Explorador",
  "master-hunter": "Mestre Caçador",
  "bulwark-2": "Baluarte +2",
  "bulwark-4": "Baluarte +4",
  "bulwark-6": "Baluarte +6",
  "bulwark-8": "Baluarte +8",
  "bulwark-10": "Baluarte +10",
  "knight-path": "Caminho do Cavaleiro",
  "code-of-honor": "Código de Honra",
  "duel-2": "Duelo +2",
  "duel-3": "Duelo +3",
  "duel-4": "Duelo +4",
  "duel-5": "Duelo +5",
  "bulwark-adjacent-allies": "Baluarte (aliados adjacentes)",
  resolute: "Resoluto",
  "bulwark-close-allies": "Baluarte (aliados em alcance curto)",
  "final-bravery": "Bravura Final",
  "faithful-devotee": "Devoto Fiel",
  "wild-empathy": "Empatia Selvagem",
  "wilderness-path": "Caminho dos Ermos",
  "force-of-nature": "Força da Natureza",
  "divine-hand": "Mão da Divindade",
  "special-attack-4": "Ataque Especial +4",
  "special-attack-8": "Ataque Especial +8",
  "special-attack-12": "Ataque Especial +12",
  "special-attack-16": "Ataque Especial +16",
  "special-attack-20": "Ataque Especial +20",
  tough: "Durão",
  "extra-attack": "Ataque Extra",
  champion: "Campeão",
  ingenuity: "Engenhosidade",
  prototype: "Protótipo",
  "craft-superior-item-1": "Fabricar Item Superior (1 melhoria)",
  "craft-superior-item-2": "Fabricar Item Superior (2 melhorias)",
  "craft-superior-item-3": "Fabricar Item Superior (3 melhorias)",
  "craft-superior-item-4": "Fabricar Item Superior (4 melhorias)",
  merchant: "Comerciante",
  "find-weakness": "Encontrar Fraqueza",
  "craft-magic-item-lesser": "Fabricar Item Mágico (menor)",
  "craft-magic-item-medium": "Fabricar Item Mágico (médio)",
  "craft-magic-item-greater": "Fabricar Item Mágico (maior)",
  "dragons-eye": "Olho do Dragão",
  masterpiece: "Obra-Prima",
  "sneak-attack-1d6": "Ataque Furtivo (1d6)",
  "sneak-attack-2d6": "Ataque Furtivo (2d6)",
  "sneak-attack-3d6": "Ataque Furtivo (3d6)",
  "sneak-attack-4d6": "Ataque Furtivo (4d6)",
  "sneak-attack-5d6": "Ataque Furtivo (5d6)",
  "sneak-attack-6d6": "Ataque Furtivo (6d6)",
  "sneak-attack-7d6": "Ataque Furtivo (7d6)",
  "sneak-attack-8d6": "Ataque Furtivo (8d6)",
  "sneak-attack-9d6": "Ataque Furtivo (9d6)",
  "sneak-attack-10d6": "Ataque Furtivo (10d6)",
  expertise: "Especialista",
  "uncanny-dodge": "Esquiva Sobrenatural",
  "eyes-in-the-back": "Olhos nas Costas",
  "right-person-for-the-job": "Pessoa Certa para o Serviço",
  "brawl-1d6": "Briga (1d6)",
  "brawl-1d8": "Briga (1d8)",
  "brawl-1d10": "Briga (1d10)",
  "brawl-2d6": "Briga (2d6)",
  "brawl-2d8": "Briga (2d8)",
  "lightning-blow": "Golpe Relâmpago",
  "thick-skin-constitution": "Casca Grossa (Con)",
  "thick-skin-constitution-1": "Casca Grossa (Con+1)",
  "thick-skin-constitution-2": "Casca Grossa (Con+2)",
  "thick-skin-constitution-3": "Casca Grossa (Con+3)",
  "thick-skin-constitution-4": "Casca Grossa (Con+4)",
  "cruel-blow": "Golpe Cruel",
  "violent-blow": "Golpe Violento",
  "king-of-the-street-2d10": "Dono da Rua (2d10)",
  "self-confidence": "Autoconfiança",
  spoils: "Espólio",
  pride: "Orgulho",
  "sharp-words-2d6": "Palavras Afiadas (2d6)",
  "sharp-words-4d6": "Palavras Afiadas (4d6)",
  "sharp-words-6d6": "Palavras Afiadas (6d6)",
  "sharp-words-8d6": "Palavras Afiadas (8d6)",
  "sharp-words-10d6": "Palavras Afiadas (10d6)",
  wealth: "Riqueza",
  "shout-orders": "Gritar Ordens",
  "aristocratic-presence": "Presença Aristocrática",
  royalty: "Realeza",
  blessed: "Abençoado",
  "hero-code": "Código do Herói",
  "divine-strike-1d8": "Golpe Divino (+1d8)",
  "divine-strike-2d8": "Golpe Divino (+2d8)",
  "divine-strike-3d8": "Golpe Divino (+3d8)",
  "divine-strike-4d8": "Golpe Divino (+4d8)",
  "divine-strike-5d8": "Golpe Divino (+5d8)",
  "lay-on-hands-1d8-1": "Cura pelas Mãos (1d8+1 PV)",
  "lay-on-hands-2d8-2": "Cura pelas Mãos (2d8+2 PV)",
  "lay-on-hands-3d8-3": "Cura pelas Mãos (3d8+3 PV)",
  "lay-on-hands-4d8-4": "Cura pelas Mãos (4d8+4 PV)",
  "lay-on-hands-5d8-5": "Cura pelas Mãos (5d8+5 PV)",
  "holy-aura": "Aura Sagrada",
  "justice-blessing": "Bênção da Justiça",
  "holy-avenger": "Vingador Sagrado",
};
const skillOptions = Object.values(skills).sort((a, b) =>
  a.name.localeCompare(b.name, "pt-BR"),
);
const proficiencyOptions = [
  ...new Set(
    Object.values(classes).flatMap(({ proficiencies }) => proficiencies),
  ),
];
const spellSchoolOptions = [
  ["abjuration", "Abjuração"],
  ["conjuration", "Convocação"],
  ["divination", "Adivinhação"],
  ["enchantment", "Encantamento"],
  ["evocation", "Evocação"],
  ["illusion", "Ilusão"],
  ["necromancy", "Necromancia"],
  ["transmutation", "Transmutação"],
];
const extraPowerOptions = {
  "foco-em-magia": {
    key: "schoolId",
    label: "Escola de magia escolhida",
    options: spellSchoolOptions,
  },
  "school-specialist": {
    key: "schoolId",
    label: "Escola de magia escolhida",
    options: spellSchoolOptions,
  },
  familiar: {
    key: "familiarId",
    label: "Benefício do familiar",
    options: Object.entries(arcanistFamiliarOptions).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
  "spirit-totem": {
    key: "totemId",
    label: "Animal totêmico",
    options: Object.entries(barbarianTotems).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
  "animal-companion": {
    key: "companionType",
    label: "Tipo de companheiro animal",
    options: Object.entries(druidAnimalCompanionTypes).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
  "wild-shape": {
    key: "formId",
    label: "Forma selvagem",
    options: Object.entries(druidWildShapeForms).map(([id, option]) => [
      id,
      option.name,
    ]),
  },
};

function getClassLevels(levels) {
  return levels.reduce((result, entry) => {
    if (entry?.classId && classes[entry.classId]) {
      result[entry.classId] = (result[entry.classId] || 0) + 1;
    }
    return result;
  }, {});
}

function getSpellChoicesForClass(classId, levels, classChoices = {}) {
  const choices = levels.filter(
    (entry) => entry.classId === classId && entry.power?.type === "class",
  );
  const powers = choices.map((entry) =>
    (classPowers[classId] || []).find(({ id }) => id === entry.power.id),
  );
  const feySpellId =
    classId === "arcanist" && classChoices.arcanist?.bloodlineId === "fey"
      ? classChoices.arcanist.bloodlineChoices?.spellId
      : null;
  return {
    additionalKnownSpells:
      powers.reduce(
        (total, power) =>
          total +
          (power?.effect?.additionalKnownSpells || 0) +
          (power?.effect?.learnOneDivineSpell || 0) +
          (power?.effect?.learnOneSpell ? 1 : 0) +
          (power?.effect?.learnSpell ? 1 : 0),
        0,
      ) + (feySpellId ? 1 : 0),
    fixedSpellIds: [
      ...powers
        .map((power, index) => {
          if (typeof power?.effect?.learnSpell === "string") {
            return power.effect.learnSpell;
          }
          if (choices[index]?.power.id === "spirit-totem") {
            return barbarianTotems[choices[index].power.options?.totemId]
              ?.spell;
          }
          return null;
        })
        .filter((spellId) => typeof spellId === "string"),
      ...(feySpellId ? [feySpellId] : []),
    ],
    selectedSpellIds: choices
      .map((entry) => entry.power.options?.spellId)
      .filter(Boolean),
  };
}

function getSelectedKnownSpellIds(
  knownSpellsByClass,
  levels,
  classChoices = {},
) {
  const classIds = [
    ...new Set([
      ...Object.keys(knownSpellsByClass),
      ...levels.map((entry) => entry.classId),
    ]),
  ];
  return [
    ...Object.values(knownSpellsByClass).flat(),
    ...classIds.flatMap((classId) => {
      const choices = getSpellChoicesForClass(classId, levels, classChoices);
      return [...choices.fixedSpellIds, ...choices.selectedSpellIds];
    }),
  ];
}

function getSelectedPowers(levels) {
  return levels.reduce(
    (result, entry) => {
      if (entry?.power?.type && entry.power.id) {
        result[entry.power.type].push(entry.power.id);
      }
      return result;
    },
    { class: [], general: [], tormenta: [] },
  );
}

function getSkillRequirementName(skillId) {
  const specializationLabels = {
    alchemist: "Alquimia",
    armorer: "Armeiro",
    cook: "Culinária",
    scribe: "Escriba",
  };
  const [baseSkillId, specialization] = skillId.split("-", 2);
  const skillName =
    skills[skillId]?.name || skills[baseSkillId]?.name || skillId;

  return specialization
    ? `${skillName} (${specializationLabels[specialization] || specialization})`
    : skillName;
}

function describeClassPowerRequirement(requirement, classId) {
  if (requirement.startsWith("class-feature:")) {
    const [, requiredClassId, featureId, expectedValue] =
      requirement.split(":");
    const className = classes[requiredClassId]?.name || requiredClassId;
    const featureName =
      { knightPath: "Caminho do Cavaleiro" }[featureId] || featureId;
    const optionName =
      { mount: "Montaria", bastion: "Bastião" }[expectedValue] || expectedValue;
    return featureName + " (" + className + "): " + optionName;
  }

  if (requirement.startsWith("devotee-except:")) {
    return "Devoto de uma divindade (exceto Lena e Marah)";
  }

  if (requirement.startsWith("class-level:")) {
    return (
      "Nível " +
      requirement.split(":")[1] +
      " de " +
      (classes[classId]?.name || "classe")
    );
  }

  if (requirement.startsWith("attribute:")) {
    const [, attribute, minimum] = requirement.split(":");
    return (ATTRIBUTE_LABELS[attribute] || attribute) + " " + minimum;
  }

  if (requirement.startsWith("trained:")) {
    const skillId = requirement.slice(8);
    return "Treinamento em " + getSkillRequirementName(skillId);
  }

  if (requirement.startsWith("path:")) {
    const paths = requirement
      .slice(5)
      .split("-or-")
      .map(
        (path) =>
          ({ bruxo: "Bruxo", feiticeiro: "Feiticeiro", mago: "Mago" })[path] ||
          path,
      );
    return "Caminho: " + paths.join(" ou ");
  }

  if (requirement.startsWith("power:")) {
    const names = requirement
      .slice(6)
      .split("-or-")
      .map((id) => {
        const classPower = Object.values(classPowers)
          .flat()
          .find((power) => power.id === id);
        return (
          classPower?.name ||
          generalPowers[id]?.name ||
          tormentaPowers[id]?.name ||
          grantedPowers[id]?.name ||
          spells.find((spell) => spell.id === id)?.name ||
          id
        );
      });
    return "Poder: " + names.join(" ou ");
  }

  const labels = {
    "major-deity-devotee": "Devoto de uma divindade maior",
    devotee: "Devoto de uma divindade",
    "musical-instrument": "Instrumento musical",
    "shield-proficiency": "Proficiência com escudos",
    "heavy-armor": "Armadura pesada",
    "any-mass-power": "Poder de massa",
  };

  return labels[requirement] || requirement;
}

function formatGeneralPowerRequirement(requirement) {
  const humanizeId = (id) =>
    id
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (letter) => letter.toLocaleUpperCase("pt-BR"));

  const attributeMatch = requirement.match(/^(\w+) (\d+)$/);
  if (attributeMatch) {
    const [, attributeId, minimum] = attributeMatch;
    return `${ATTRIBUTE_LABELS[attributeId] || humanizeId(attributeId)} ${minimum}`;
  }

  const characterLevelMatch = requirement.match(/^nível de personagem (\d+)$/);
  if (characterLevelMatch) {
    return `${characterLevelMatch[1]}º nível de personagem`;
  }

  const classLevelMatch = requirement.match(/^nível (\d+) na classe (.+)$/);
  if (classLevelMatch) {
    const [, level, classId] = classLevelMatch;
    return `${level}º nível de ${classes[classId]?.name || humanizeId(classId)}`;
  }

  const powerMatch = requirement.match(/^poder (.+)$/);
  if (powerMatch) {
    const powerId = powerMatch[1];
    const classPower = Object.values(classPowers)
      .flat()
      .find((power) => power.id === powerId);
    const powerName =
      generalPowers[powerId]?.name ||
      tormentaPowers[powerId]?.name ||
      grantedPowers[powerId]?.name ||
      classPower?.name ||
      spells.find((spell) => spell.id === powerId)?.name;
    return powerName || humanizeId(powerId);
  }

  const skillMatch = requirement.match(/^treinamento em (.+)$/);
  if (skillMatch) {
    const skillId = skillMatch[1];
    return `Treinamento em ${getSkillRequirementName(skillId)}`;
  }

  const proficiencyMatch = requirement.match(/^proficiência: (.+)$/);
  if (proficiencyMatch) {
    const proficiencyLabels = {
      "heavy-armor": "armaduras pesadas",
      "light-armor": "armaduras leves",
      shields: "escudos",
      "simple-weapons": "armas simples",
      "martial-weapons": "armas marciais",
      "exotic-weapons": "armas exóticas",
      firearms: "armas de fogo",
      "chosen-weapon": "arma escolhida",
    };
    const proficiencyId = proficiencyMatch[1];
    return `Proficiência em ${proficiencyLabels[proficiencyId] || humanizeId(proficiencyId)}`;
  }

  const deityMatch = requirement.match(/^devoção a (.+)$/);
  if (deityMatch) {
    const deityId = deityMatch[1];
    return `Devoção a ${deities[deityId]?.name || humanizeId(deityId)}`;
  }

  const classMatch = requirement.match(/^classe (.+)$/);
  if (classMatch) {
    const classId = classMatch[1];
    return classes[classId]?.name || humanizeId(classId);
  }

  const featureMatch = requirement.match(/^habilidade de classe (.+)$/);
  if (featureMatch) {
    const featureId = featureMatch[1];
    return classFeatureLabels[featureId] || humanizeId(featureId);
  }

  const alternativeMatch = requirement.match(
    /^um dos seguintes requisitos: (.+)$/,
  );
  if (alternativeMatch) {
    return alternativeMatch[1]
      .split(" ou ")
      .map(formatGeneralPowerRequirement)
      .join(" ou ");
  }

  const tormentaPowersMatch = requirement.match(/^(\d+) poderes da Tormenta$/);
  if (tormentaPowersMatch) {
    return `${tormentaPowersMatch[1]} poderes da Tormenta`;
  }

  return requirement;
}

function getPowerOptions({ type, classId, character, selectedPowers }) {
  if (type === "class") {
    return (classPowers[classId] || [])
      .map((power) => {
        const requirements = evaluateClassPowerRequirements(classId, power, {
          ...character,
          classPowerIds: selectedPowers.class,
        });
        const missingRequirements = requirements.missing.map((requirement) =>
          describeClassPowerRequirement(requirement, classId),
        );
        if (!power.repeatable && selectedPowers.class.includes(power.id)) {
          missingRequirements.push("Já escolhido em um nível anterior");
        }

        return { ...power, missingRequirements };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }

  const catalog = powerCatalogs[type] || {};
  return Object.values(catalog)
    .map((power) => {
      const requirements = evaluateRequirements(power.requirements, {
        ...character,
        trainedSkills: character.trainedSkills?.length
          ? [...character.trainedSkills, "chosen-skill"]
          : [],
        proficiencies:
          power.id === "foco-em-arma"
            ? [...(character.proficiencies || []), "chosen-weapon"]
            : character.proficiencies,
        powers: [...selectedPowers.general, ...selectedPowers.class],
        tormentaPowers: selectedPowers.tormenta,
      });
      const missingRequirements = requirements.missing.map(
        formatGeneralPowerRequirement,
      );
      if (!power.repeatable && selectedPowers[type].includes(power.id)) {
        missingRequirements.push("Já escolhido em um nível anterior");
      }

      return { ...power, missingRequirements };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

const magicSchools = [
  ["abjuration", "Abjuração"],
  ["conjuration", "Convocação"],
  ["divination", "Adivinhação"],
  ["enchantment", "Encantamento"],
  ["evocation", "Evocação"],
  ["illusion", "Ilusão"],
  ["necromancy", "Necromancia"],
  ["transmutation", "Transmutação"],
];

function SchoolSelection({ classId, selectedSchools, onChange }) {
  return (
    <fieldset className={styles.schoolField}>
      <legend>Escolas de magia ({selectedSchools.length}/3)</legend>
      {magicSchools.map(([schoolId, label]) => (
        <label className={styles.schoolOption} key={schoolId}>
          <input
            type="checkbox"
            role="switch"
            checked={selectedSchools.includes(schoolId)}
            disabled={
              !selectedSchools.includes(schoolId) && selectedSchools.length >= 3
            }
            onChange={(event) =>
              onChange(classId, schoolId, event.target.checked)
            }
          />
          <span className={styles.schoolTrack} aria-hidden="true" />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function CharacterProgression({
  draft,
  creationValidation,
  onSpellSelectionChange,
  onSchoolSelectionChange,
  onDeityPowersChange,
  onDevotionRestrictionChange,
  onInitialFeatureChoiceChange,
  onProgressionSummaryChange,
}) {
  const [levels, setLevels] = useState([
    {
      classId: draft.classId,
      featureChoices: draft.classFeatureChoices || {},
    },
  ]);
  const [classChoices, setClassChoices] = useState(() => {
    const initialChoices = draft.classChoices || {};
    if (draft.classId !== "arcanist" || !initialChoices.magicPath) {
      return initialChoices;
    }

    return {
      ...initialChoices,
      arcanist: {
        ...initialChoices.arcanist,
        magicPath: initialChoices.magicPath,
      },
    };
  });
  const deityId = draft.deityId || "";
  const deityPowers = useMemo(
    () => draft.deityPowers || [],
    [draft.deityPowers],
  );
  const worshipGood = Boolean(draft.worshipGood);
  const worshipPantheon = Boolean(draft.worshipPantheon);
  const pantheonEnergy = draft.pantheonEnergy || "";
  const knownSpellsByClass = useMemo(
    () => draft.knownSpellsByClass || {},
    [draft.knownSpellsByClass],
  );
  const selectedSchoolsByClass = useMemo(
    () => draft.selectedSchoolsByClass || {},
    [draft.selectedSchoolsByClass],
  );
  const [showProgression, setShowProgression] = useState(true);

  const allSelectedKnownSpellIds = getSelectedKnownSpellIds(
    knownSpellsByClass,
    levels,
    classChoices,
  );

  const trainedSkills = useMemo(
    () => creationValidation.trainedSkills || [],
    [creationValidation.trainedSkills],
  );
  const proficiencies = useMemo(
    () => classes[draft.classId]?.proficiencies || [],
    [draft.classId],
  );
  const deity = deityId || null;

  const progression = useMemo(
    () =>
      validateCharacterProgression({
        levels,
        attributes: creationValidation.attributes,
        raceId: draft.raceId,
        raceChoices: draft.raceSelections || {},
        gender: draft.gender,
        specialDevoteeGroup: draft.specialDevoteeGroup,
        lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
        classChoices,
        primaryClassId: draft.classId,
        trainedSkills,
        proficiencies,
        deity,
        deityPowers,
        worshipGood,
        worshipPantheon,
        pantheonEnergy,
        knownSpellIds: draft.knownSpellIds || [],
        knownSpellsByClass,
        selectedSchoolsByClass,
        equipment: draft.equipment,
      }),
    [
      levels,
      creationValidation.attributes,
      draft.knownSpellIds,
      draft.raceId,
      draft.raceSelections,
      draft.gender,
      draft.specialDevoteeGroup,
      draft.lenaClericHasGivenBirth,
      draft.classId,
      classChoices,
      trainedSkills,
      proficiencies,
      deity,
      deityPowers,
      worshipGood,
      worshipPantheon,
      pantheonEnergy,
      knownSpellsByClass,
      selectedSchoolsByClass,
      draft.equipment,
    ],
  );

  useEffect(() => {
    onProgressionSummaryChange({
      characterLevel: progression.characterLevel,
      classLevels: progression.classLevels,
      stats: progression.stats,
      equipmentLoad: progression.equipmentLoad,
      effectiveAttributes: progression.effectiveAttributes,
      trainedSkills: progression.trainedSkills,
      skillScores: progression.skillScores,
      classFeaturesByLevel: progression.classFeaturesByLevel,
      selectedPowers: progression.selectedPowers,
      powerChoices: progression.powerChoices,
    });
  }, [progression, onProgressionSummaryChange]);

  const classLevels = progression.classLevels;
  const selectedPowers = progression.selectedPowers;
  const currentAttributes = progression.effectiveAttributes;

  function updateLevel(index, changes) {
    setLevels((current) =>
      current.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, ...changes } : entry,
      ),
    );
  }

  function updateClassChoice(classId, key, value) {
    setClassChoices((current) => ({
      ...current,
      [classId]: { ...current[classId], [key]: value },
    }));
  }

  function updateBloodlineChoice(key, value) {
    setClassChoices((current) => ({
      ...current,
      arcanist: {
        ...current.arcanist,
        bloodlineChoices: {
          ...current.arcanist?.bloodlineChoices,
          [key]: value,
        },
      },
    }));
  }

  function getLevelContext(index) {
    const previousLevels = levels.slice(0, index + 1);
    const currentClassLevels = getClassLevels(previousLevels);
    const currentSelectedPowers = getSelectedPowers(levels.slice(0, index));
    const currentClassId = levels[index].classId;
    const classLevel = currentClassLevels[currentClassId] || 0;
    const prefixLevels = previousLevels.map((entry, entryIndex) =>
      entryIndex === index
        ? { ...entry, power: undefined, featureChoices: undefined }
        : entry,
    );
    const prefixValidation = validateCharacterProgression({
      levels: prefixLevels,
      attributes: creationValidation.attributes,
      raceId: draft.raceId,
      raceChoices: draft.raceSelections || {},
      gender: draft.gender,
      specialDevoteeGroup: draft.specialDevoteeGroup,
      lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
      classChoices,
      primaryClassId: draft.classId,
      trainedSkills,
      proficiencies,
      deity,
      deityPowers,
      worshipGood,
      worshipPantheon,
      pantheonEnergy,
    });
    const classProgression = (() => {
      try {
        return getCharacterClassProgression(currentClassLevels);
      } catch {
        return null;
      }
    })();

    const classFeatureChoices = previousLevels.reduce((choices, entry) => {
      const selected = entry.featureChoices || {};
      if (selected.knightPath) {
        choices[entry.classId] = {
          ...(choices[entry.classId] || {}),
          knightPath: selected.knightPath,
        };
      }
      if (selected.paladinBlessing) {
        choices[entry.classId] = {
          ...(choices[entry.classId] || {}),
          paladinBlessing: selected.paladinBlessing,
        };
      }
      return choices;
    }, {});

    return {
      classId: currentClassId,
      classLevel,
      classLevels: currentClassLevels,
      selectedPowers: currentSelectedPowers,
      previousExplorerTerrainBonuses:
        prefixValidation.explorerTerrainBonuses || {},
      character: {
        level: index + 1,
        classLevels: currentClassLevels,
        classIds: Object.keys(currentClassLevels),
        classPaths: Object.fromEntries(
          Object.entries(classChoices).map(([id, choices]) => [
            id,
            choices?.path || choices?.magicPath,
          ]),
        ),
        classFeatures: classProgression?.classFeatures || [],
        classFeatureChoices,
        maximumSpellCircle: classProgression?.maximumSpellCircle || 0,
        attributes: prefixValidation.effectiveAttributes,
        attributeIncreaseSelections:
          prefixValidation.attributeIncreaseSelections,
        trainedSkills: prefixValidation.trainedSkills,
        proficiencies: prefixValidation.proficiencies,
        deity,
        grantedPowers: deityPowers,
        knownSpellIds: prefixValidation.knownSpellIds,
        powers: [
          ...currentSelectedPowers.general,
          ...currentSelectedPowers.class,
        ],
        tormentaPowers: currentSelectedPowers.tormenta,
        classPowerIds: currentSelectedPowers.class,
      },
    };
  }

  function handleClassChange(index, classId) {
    updateLevel(index, { classId, power: undefined });
  }

  function handlePowerTypeChange(index, type) {
    updateLevel(index, {
      power: type ? { type, id: "", options: {} } : undefined,
    });
  }

  function handlePowerChange(index, powerId) {
    const entry = levels[index];
    updateLevel(index, {
      power: powerId
        ? { ...entry.power, id: powerId, options: {} }
        : { ...entry.power, id: "", options: {} },
    });
  }

  function updatePowerOption(index, key, value) {
    const entry = levels[index];
    updateLevel(index, {
      power: {
        ...entry.power,
        options: { ...(entry.power?.options || {}), [key]: value },
      },
    });
  }

  function updateFeatureChoice(index, key, value) {
    const entry = levels[index];
    const nextFeatureChoices = {
      ...(entry.featureChoices || {}),
      [key]: value,
    };
    updateLevel(index, { featureChoices: nextFeatureChoices });
    if (index === 0) {
      onInitialFeatureChoiceChange(key, value);
    }
  }

  function updateNestedFeatureChoice(index, parentKey, key, value) {
    const entry = levels[index];
    const nextParent = {
      ...(entry.featureChoices?.[parentKey] || {}),
      [key]: value,
    };
    updateLevel(index, {
      featureChoices: {
        ...(entry.featureChoices || {}),
        [parentKey]: nextParent,
      },
    });
    if (index === 0) {
      onInitialFeatureChoiceChange(parentKey, nextParent);
    }
  }

  function updatePrototypeItem(index, itemIndex, key, value) {
    const entry = levels[index];
    const items = [...(entry.featureChoices?.prototype?.items || [])];
    while (items.length < 10) {
      items.push({ name: "", price: "" });
    }
    items[itemIndex] = { ...items[itemIndex], [key]: value };
    updateNestedFeatureChoice(index, "prototype", "items", items);
  }

  function toggleSpecialistSkill(index, skillId) {
    const selected = levels[index].featureChoices?.specialistSkillIds || [];
    const next = selected.includes(skillId)
      ? selected.filter((id) => id !== skillId)
      : [...selected, skillId];
    updateFeatureChoice(index, "specialistSkillIds", next);
  }

  function updateSpellSelection(key, classId, index, value) {
    onSpellSelectionChange(key, classId, index, value);
  }

  function focusDeityField() {
    const field = document.getElementById("deity-select");
    field?.scrollIntoView({ behavior: "smooth", block: "center" });
    field?.focus({ preventScroll: true });
  }

  function updateSelectedSchools(classId, schoolId, checked) {
    onSchoolSelectionChange(classId, schoolId, checked);
  }

  const spellcastingClasses = Object.entries(classLevels).filter(
    ([classId, level]) =>
      level > 0 &&
      spellcastingClassIds.includes(classId) &&
      (level > 1 || levels.findIndex((entry) => entry.classId === classId) > 0),
  );

  const devotionClasses = Object.keys(classLevels).filter((classId) =>
    ["paladin", "cleric", "druid"].includes(classId),
  );
  const missingDevotionClasses = devotionClasses.filter((classId) => {
    if (classId === "paladin") {
      return !deity && !worshipGood;
    }
    if (classId === "cleric") {
      return !deity && !worshipPantheon;
    }
    return !deity;
  });
  const deityEligibility = deity
    ? canChooseDeity({
        deityId: deity,
        raceId: draft.raceId,
        lineage: draft.raceSelections?.lineage,
        classIds: Object.keys(classLevels),
        gender: draft.gender,
        specialDevoteeGroup: draft.specialDevoteeGroup,
        lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
      })
    : { eligible: true, reason: null, restrictiveClassIds: [] };
  const incompatibleDeityClasses = deityEligibility.restrictiveClassIds || [];
  const additionalDeityPowerRequired =
    Boolean(deity) &&
    Boolean(classLevels.paladin || classLevels.cleric || classLevels.druid) &&
    deityPowers.length < 2 &&
    ["paladin", "cleric", "druid"].some(
      (classId) => levels.findIndex((entry) => entry.classId === classId) > 0,
    );
  const selectedDeity = deity ? deities[deity] : null;
  const deityPowerCount =
    classLevels.paladin || classLevels.cleric || classLevels.druid
      ? 2
      : deity
        ? 1
        : 0;
  const deityPowerContext = {
    level: progression.characterLevel,
    classLevels,
    classIds: Object.keys(classLevels),
    classPaths: Object.fromEntries(
      Object.entries(classChoices).map(([id, choices]) => [
        id,
        choices?.path || choices?.magicPath,
      ]),
    ),
    classFeatures: progression.progression?.classFeatures || [],
    maximumSpellCircle: progression.progression?.maximumSpellCircle || 0,
    attributes: progression.effectiveAttributes,
    trainedSkills: progression.trainedSkills,
    proficiencies: progression.proficiencies,
    deity,
    grantedPowers: deityPowers,
    powers: [...selectedPowers.general, ...selectedPowers.class],
    tormentaPowers: selectedPowers.tormenta,
    knownSpellIds: progression.knownSpellIds || allSelectedKnownSpellIds,
  };
  const deityPowerOptions = (selectedDeity?.grantedPowers || []).map(
    (powerId) => {
      const power = grantedPowers[powerId];
      const requirements = power
        ? evaluateRequirements(power.requirements, deityPowerContext)
        : { eligible: false, missing: ["Poder concedido inválido"] };
      return {
        id: powerId,
        name: power?.name || powerId,
        eligible: requirements.eligible,
        missing: requirements.missing,
      };
    },
  );

  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>Etapa seguinte</span>
          <h2>Evolução do personagem</h2>
          <p>
            Registre cada nível na ordem em que foi adquirido. A classe inicial
            vem da ficha criada acima; níveis posteriores podem avançar a classe
            atual ou iniciar uma nova classe.
          </p>
        </div>
        <button
          type="button"
          className={styles.toggleButton}
          onClick={() => setShowProgression((current) => !current)}
        >
          {showProgression ? "Ocultar evolução" : "Começar evolução"}
        </button>
      </div>

      {showProgression && (
        <>
          <div className={styles.summary}>
            <div>
              <span>Nível total</span>
              <strong>{progression.characterLevel}/20</strong>
            </div>
            <div>
              <span>PV máximos</span>
              <strong>{progression.stats?.maximumHitPoints ?? "—"}</strong>
            </div>
            <div>
              <span>PM máximos</span>
              <strong>{progression.stats?.maximumMana ?? "—"}</strong>
            </div>
            <div>
              <span>Defesa</span>
              <strong>{progression.stats?.defense ?? "—"}</strong>
            </div>
          </div>

          <div className={styles.levelList}>
            {levels.slice(1).map((entry, visibleIndex) => {
              const index = visibleIndex + 1;
              const context = getLevelContext(index);
              const { classId, classLevel } = context;
              const powerType = entry.power?.type || "";
              const powerOptions = powerType
                ? getPowerOptions({
                    type: powerType,
                    classId,
                    character: context.character,
                    selectedPowers: context.selectedPowers,
                  })
                : [];
              const selectedPower =
                powerCatalogs[powerType]?.[classId]?.find?.(
                  ({ id }) => id === entry.power?.id,
                ) ||
                powerCatalogs[powerType]?.[entry.power?.id] ||
                classPowers[classId]?.find(({ id }) => id === entry.power?.id);

              return (
                <article className={styles.levelCard} key={index}>
                  <div className={styles.levelHeading}>
                    <h3>{index + 1}º nível de personagem</h3>
                    {index > 0 && (
                      <span>
                        {classLevel}º nível de {classes[classId]?.name}
                      </span>
                    )}
                  </div>
                  <label className={styles.field}>
                    <span>Classe neste nível</span>
                    <select
                      value={entry.classId}
                      disabled={index === 0}
                      onChange={(event) =>
                        handleClassChange(index, event.target.value)
                      }
                    >
                      {classOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  {classLevel === 1 ? (
                    <p className={styles.note}>
                      Primeiro nível nesta classe: recebe as habilidades de 1º
                      nível, mas não escolhe poder de classe nem recebe
                      novamente as perícias e proficiências iniciais.
                    </p>
                  ) : (
                    <div className={styles.powerFields}>
                      <label className={styles.field}>
                        <span>Categoria do poder</span>
                        <select
                          value={powerType}
                          onChange={(event) =>
                            handlePowerTypeChange(index, event.target.value)
                          }
                        >
                          <option value="">Selecione</option>
                          <option value="class">Poder de classe</option>
                          <option value="general">Poder geral</option>
                          <option value="tormenta">Poder da Tormenta</option>
                        </select>
                      </label>
                      {powerType && (
                        <div className={styles.field}>
                          <span>Poder escolhido</span>
                          <PowerChoiceList
                            name="Poder escolhido"
                            options={powerOptions}
                            selected={entry.power?.id || ""}
                            onChange={(value) =>
                              handlePowerChange(index, value)
                            }
                            emptyLabel="Selecione um poder"
                          />
                        </div>
                      )}
                      {selectedPower?.effectDescription && (
                        <p className={styles.note}>
                          {selectedPower.effectDescription}
                        </p>
                      )}
                      {selectedPower?.effect?.learnSpell &&
                        typeof selectedPower.effect.learnSpell === "object" && (
                          <label className={styles.field}>
                            <span>Magia aprendida por este poder</span>
                            <select
                              value={entry.power?.options?.spellId || ""}
                              onChange={(event) =>
                                updatePowerOption(
                                  index,
                                  "spellId",
                                  event.target.value,
                                )
                              }
                            >
                              <option value="">Selecione uma magia</option>
                              {spells
                                .filter((spell) => {
                                  const rule = selectedPower.effect.learnSpell;
                                  const schools = Array.isArray(rule.school)
                                    ? rule.school
                                    : [rule.school];
                                  const types = Array.isArray(rule.type)
                                    ? rule.type
                                    : [rule.type];
                                  return (
                                    (!schools[0] ||
                                      schools.includes(spell.school)) &&
                                    (!types[0] || types.includes(spell.type)) &&
                                    (!selectedSchoolsByClass[classId]?.length ||
                                      selectedSchoolsByClass[classId].includes(
                                        spell.school,
                                      )) &&
                                    spell.circle <=
                                      (context.character.maximumSpellCircle ||
                                        1)
                                  );
                                })
                                .map((spell) => (
                                  <option key={spell.id} value={spell.id}>
                                    {spell.name} ({spell.circle}º círculo)
                                  </option>
                                ))}
                            </select>
                          </label>
                        )}
                      {["magic-trick", "prayer"].includes(entry.power?.id) && (
                        <label className={styles.field}>
                          <span>
                            {entry.power.id === "magic-trick"
                              ? "Magia aprendida pelo Truque Mágico"
                              : "Magia divina aprendida por Orar"}
                          </span>
                          <select
                            value={entry.power?.options?.spellId || ""}
                            onChange={(event) =>
                              updatePowerOption(
                                index,
                                "spellId",
                                event.target.value,
                              )
                            }
                          >
                            <option value="">Selecione uma magia</option>
                            {spells
                              .filter((spell) =>
                                entry.power.id === "magic-trick"
                                  ? spell.circle <= 2
                                  : spell.type === "divine" &&
                                    spell.circle === 1,
                              )
                              .map((spell) => (
                                <option
                                  key={spell.id}
                                  value={spell.id}
                                  disabled={
                                    allSelectedKnownSpellIds.includes(
                                      spell.id,
                                    ) &&
                                    entry.power?.options?.spellId !== spell.id
                                  }
                                >
                                  {spell.name} ({spell.circle}º círculo)
                                </option>
                              ))}
                          </select>
                        </label>
                      )}
                      {entry.power?.id === "spirit-totem" &&
                        entry.power?.options?.totemId && (
                          <p className={styles.note}>
                            Magia concedida:{" "}
                            {
                              barbarianTotems[entry.power.options.totemId]
                                ?.spell
                            }
                          </p>
                        )}
                      {extraPowerOptions[entry.power?.id] && (
                        <label className={styles.field}>
                          <span>{extraPowerOptions[entry.power.id].label}</span>
                          <select
                            value={
                              entry.power?.options?.[
                                extraPowerOptions[entry.power.id].key
                              ] || ""
                            }
                            onChange={(event) =>
                              updatePowerOption(
                                index,
                                extraPowerOptions[entry.power.id].key,
                                event.target.value,
                              )
                            }
                          >
                            <option value="">Selecione uma opção</option>
                            {extraPowerOptions[entry.power.id].options.map(
                              ([id, label]) => (
                                <option key={id} value={id}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                        </label>
                      )}
                      {["favored-enemy", "weapon-specialization"].includes(
                        entry.power?.id,
                      ) && (
                        <label className={styles.field}>
                          <span>
                            {entry.power.id === "favored-enemy"
                              ? "Tipo de criatura ou raça escolhida"
                              : "Arma escolhida"}
                          </span>
                          <input
                            value={
                              entry.power?.options?.[
                                entry.power.id === "favored-enemy"
                                  ? "creatureType"
                                  : "weaponId"
                              ] || ""
                            }
                            onChange={(event) =>
                              updatePowerOption(
                                index,
                                entry.power.id === "favored-enemy"
                                  ? "creatureType"
                                  : "weaponId",
                                event.target.value,
                              )
                            }
                          />
                        </label>
                      )}
                      {["treinamento-em-pericia", "foco-em-pericia"].includes(
                        entry.power?.id,
                      ) && (
                        <label className={styles.field}>
                          <span>
                            {entry.power.id === "foco-em-pericia"
                              ? "Perícia treinada para receber Foco"
                              : "Perícia que será treinada"}
                          </span>
                          <select
                            value={entry.power?.options?.skillId || ""}
                            onChange={(event) =>
                              updatePowerOption(
                                index,
                                "skillId",
                                event.target.value,
                              )
                            }
                          >
                            <option value="">Selecione uma perícia</option>
                            {skillOptions
                              .filter((skill) =>
                                entry.power.id === "foco-em-pericia"
                                  ? context.character.trainedSkills.includes(
                                      skill.id,
                                    )
                                  : !context.character.trainedSkills.includes(
                                      skill.id,
                                    ),
                              )
                              .map((skill) => (
                                <option key={skill.id} value={skill.id}>
                                  {skill.name}
                                </option>
                              ))}
                          </select>
                        </label>
                      )}
                      {entry.power?.id === "proficiencia" && (
                        <label className={styles.field}>
                          <span>Proficiência concedida</span>
                          <select
                            value={entry.power?.options?.proficiencyId || ""}
                            onChange={(event) =>
                              updatePowerOption(
                                index,
                                "proficiencyId",
                                event.target.value,
                              )
                            }
                          >
                            <option value="">Selecione uma proficiência</option>
                            {proficiencyOptions
                              .filter(
                                (proficiency) =>
                                  !context.character.proficiencies.includes(
                                    proficiency,
                                  ),
                              )
                              .map((proficiency) => (
                                <option key={proficiency} value={proficiency}>
                                  {proficiency}
                                </option>
                              ))}
                          </select>
                        </label>
                      )}
                      {entry.power?.id === "foco-em-arma" && (
                        <label className={styles.field}>
                          <span>Arma escolhida</span>
                          <input
                            value={entry.power?.options?.weaponId || ""}
                            onChange={(event) =>
                              updatePowerOption(
                                index,
                                "weaponId",
                                event.target.value,
                              )
                            }
                            placeholder="Informe o nome da arma"
                          />
                        </label>
                      )}
                      {selectedPower?.effect?.attributeBonus && (
                        <label className={styles.field}>
                          <span>Atributo que receberá +1</span>
                          <select
                            value={entry.power?.options?.attributeId || ""}
                            onChange={(event) =>
                              updatePowerOption(
                                index,
                                "attributeId",
                                event.target.value,
                              )
                            }
                          >
                            <option value="">Selecione o atributo</option>
                            {ATTRIBUTE_IDS.map((attributeId) => {
                              const alreadyIncreased =
                                context.character.attributeIncreaseSelections?.[
                                  getCharacterTier(context.character.level).id
                                ]?.[attributeId];

                              return (
                                <option
                                  key={attributeId}
                                  value={attributeId}
                                  disabled={Boolean(alreadyIncreased)}
                                >
                                  {ATTRIBUTE_LABELS[attributeId]} (
                                  {context.character.attributes[attributeId] ??
                                    0}
                                  )
                                  {alreadyIncreased
                                    ? " — já aumentado neste patamar"
                                    : ""}
                                </option>
                              );
                            })}
                          </select>
                        </label>
                      )}
                    </div>
                  )}

                  {classId === "arcanist" && classLevel === 1 && (
                    <label className={styles.field}>
                      <span>Caminho do Arcanista</span>
                      <select
                        value={classChoices.arcanist?.magicPath || ""}
                        onChange={(event) =>
                          updateClassChoice(
                            "arcanist",
                            "magicPath",
                            event.target.value,
                          )
                        }
                      >
                        <option value="">Selecione o caminho</option>
                        {Object.keys(classes.arcanist.magicPaths).map(
                          (path) => (
                            <option key={path} value={path}>
                              {path.charAt(0).toUpperCase() + path.slice(1)}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                  )}

                  {classId === "arcanist" &&
                    classLevel === 1 &&
                    classChoices.arcanist?.magicPath === "feiticeiro" && (
                      <div className={styles.classChoiceFields}>
                        <label className={styles.field}>
                          <span>Linhagem sobrenatural</span>
                          <select
                            value={classChoices.arcanist?.bloodlineId || ""}
                            onChange={(event) =>
                              updateClassChoice(
                                "arcanist",
                                "bloodlineId",
                                event.target.value,
                              )
                            }
                          >
                            <option value="">Selecione uma linhagem</option>
                            {Object.entries(sorcererBloodlines).map(
                              ([id, bloodline]) => (
                                <option key={id} value={id}>
                                  {bloodline.name}
                                </option>
                              ),
                            )}
                          </select>
                        </label>
                        {classChoices.arcanist?.bloodlineId === "draconic" && (
                          <label className={styles.field}>
                            <span>Tipo de dano dracônico</span>
                            <select
                              value={
                                classChoices.arcanist?.bloodlineChoices
                                  ?.damageType || ""
                              }
                              onChange={(event) =>
                                updateBloodlineChoice(
                                  "damageType",
                                  event.target.value,
                                )
                              }
                            >
                              <option value="">Selecione o tipo de dano</option>
                              {[
                                ["acid", "Ácido"],
                                ["electricity", "Eletricidade"],
                                ["fire", "Fogo"],
                                ["cold", "Frio"],
                              ].map(([id, label]) => (
                                <option key={id} value={id}>
                                  {label}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                        {classChoices.arcanist?.bloodlineId === "fey" && (
                          <label className={styles.field}>
                            <span>
                              Magia da linhagem feérica (magia adicional de 1º
                              círculo)
                            </span>
                            <select
                              value={
                                classChoices.arcanist?.bloodlineChoices
                                  ?.spellId || ""
                              }
                              onChange={(event) =>
                                updateBloodlineChoice(
                                  "spellId",
                                  event.target.value,
                                )
                              }
                            >
                              <option value="">Selecione uma magia</option>
                              {spells
                                .filter(
                                  (spell) =>
                                    spell.circle === 1 &&
                                    ["enchantment", "illusion"].includes(
                                      spell.school,
                                    ),
                                )
                                .map((spell) => (
                                  <option key={spell.id} value={spell.id}>
                                    {spell.name}
                                  </option>
                                ))}
                            </select>
                          </label>
                        )}
                        {classChoices.arcanist?.bloodlineId === "red" &&
                          progression.selectedPowers.class.includes(
                            "improved-heritage",
                          ) &&
                          progression.selectedPowers.tormenta.length > 0 && (
                            <div className={styles.field}>
                              <span>
                                Magias da linhagem rubra (
                                {
                                  (
                                    classChoices.arcanist?.bloodlineChoices
                                      ?.spellIds || []
                                  ).length
                                }
                                /{progression.selectedPowers.tormenta.length})
                              </span>
                              {Array.from(
                                {
                                  length:
                                    progression.selectedPowers.tormenta.length,
                                },
                                (_, index) => (
                                  <select
                                    key={index}
                                    value={
                                      classChoices.arcanist?.bloodlineChoices
                                        ?.spellIds?.[index] || ""
                                    }
                                    onChange={(event) => {
                                      const spellIds = [
                                        ...(classChoices.arcanist
                                          ?.bloodlineChoices?.spellIds || []),
                                      ];
                                      spellIds[index] = event.target.value;
                                      updateBloodlineChoice(
                                        "spellIds",
                                        spellIds,
                                      );
                                    }}
                                  >
                                    <option value="">
                                      Selecione uma magia conhecida
                                    </option>
                                    {spells
                                      .filter((spell) =>
                                        allSelectedKnownSpellIds.includes(
                                          spell.id,
                                        ),
                                      )
                                      .map((spell) => (
                                        <option
                                          key={spell.id}
                                          value={spell.id}
                                          disabled={(
                                            classChoices.arcanist
                                              ?.bloodlineChoices?.spellIds || []
                                          ).some(
                                            (selectedId, selectedIndex) =>
                                              selectedIndex !== index &&
                                              selectedId === spell.id,
                                          )}
                                        >
                                          {spell.name} ({spell.circle}º círculo)
                                        </option>
                                      ))}
                                  </select>
                                ),
                              )}
                            </div>
                          )}
                      </div>
                    )}

                  {classId === "rogue" && classLevel === 1 && (
                    <div className={styles.classChoiceFields}>
                      <strong>
                        Especialista (
                        {entry.featureChoices?.specialistSkillIds?.length || 0}/
                        {Math.max(
                          1,
                          context.character.attributes.intelligence || 0,
                        )}
                        )
                      </strong>
                      <p className={styles.note}>
                        Escolha perícias treinadas. Ao usar Especialista, você
                        poderá gastar 1 PM para dobrar o bônus de treinamento.
                      </p>
                      {skillOptions
                        .filter((skill) =>
                          context.character.trainedSkills.includes(skill.id),
                        )
                        .map((skill) => {
                          const selected = (
                            entry.featureChoices?.specialistSkillIds || []
                          ).includes(skill.id);
                          const limit = Math.max(
                            1,
                            context.character.attributes.intelligence || 0,
                          );
                          return (
                            <label
                              className={styles.choiceCheck}
                              key={skill.id}
                            >
                              <input
                                type="checkbox"
                                checked={selected}
                                disabled={
                                  !selected &&
                                  (
                                    entry.featureChoices?.specialistSkillIds ||
                                    []
                                  ).length >= limit
                                }
                                onChange={() =>
                                  toggleSpecialistSkill(index, skill.id)
                                }
                              />
                              {skill.name}
                            </label>
                          );
                        })}
                    </div>
                  )}

                  {classId === "inventor" && classLevel === 1 && (
                    <div className={styles.classChoiceFields}>
                      <label className={styles.field}>
                        <span>Protótipo inicial</span>
                        <select
                          value={entry.featureChoices?.prototype?.type || ""}
                          onChange={(event) => {
                            const type = event.target.value;
                            updateFeatureChoice(index, "prototype", {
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
                          <option value="superior-item">
                            Um item superior
                          </option>
                          <option value="alchemical-items">
                            Dez itens alquímicos (até T$ 500)
                          </option>
                        </select>
                      </label>
                      {entry.featureChoices?.prototype?.type ===
                        "superior-item" && (
                        <label className={styles.field}>
                          <span>Item superior escolhido</span>
                          <input
                            value={
                              entry.featureChoices.prototype.description || ""
                            }
                            onChange={(event) =>
                              updateNestedFeatureChoice(
                                index,
                                "prototype",
                                "description",
                                event.target.value,
                              )
                            }
                            placeholder="Descreva o item superior"
                          />
                        </label>
                      )}
                      {entry.featureChoices?.prototype?.type ===
                        "alchemical-items" && (
                        <div className={styles.prototypeItems}>
                          <strong>Itens alquímicos (10)</strong>
                          {Array.from({ length: 10 }, (_, itemIndex) => {
                            const item =
                              entry.featureChoices.prototype.items?.[
                                itemIndex
                              ] || {};
                            return (
                              <div key={itemIndex}>
                                <input
                                  value={item.name || ""}
                                  onChange={(event) =>
                                    updatePrototypeItem(
                                      index,
                                      itemIndex,
                                      "name",
                                      event.target.value,
                                    )
                                  }
                                  placeholder={`Item ${itemIndex + 1}`}
                                />
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={item.price || ""}
                                  onChange={(event) =>
                                    updatePrototypeItem(
                                      index,
                                      itemIndex,
                                      "price",
                                      event.target.value,
                                    )
                                  }
                                  placeholder="Preço em T$"
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {classId === "hunter" &&
                    [3, 7, 11, 15, 19].includes(classLevel) && (
                      <div className={styles.classChoiceFields}>
                        <strong>Explorador</strong>
                        {classLevel > 3 && (
                          <label className={styles.field}>
                            <span>Tipo de escolha</span>
                            <select
                              value={entry.featureChoices?.explorer?.mode || ""}
                              onChange={(event) =>
                                updateNestedFeatureChoice(
                                  index,
                                  "explorer",
                                  "mode",
                                  event.target.value,
                                )
                              }
                            >
                              <option value="">Selecione</option>
                              <option value="new">Escolher novo terreno</option>
                              <option value="improve">
                                Aumentar bônus de terreno existente (+2)
                              </option>
                            </select>
                          </label>
                        )}
                        <label className={styles.field}>
                          <span>Terreno</span>
                          <select
                            value={
                              entry.featureChoices?.explorer?.terrainId || ""
                            }
                            onChange={(event) => {
                              if (classLevel === 3) {
                                updateLevel(index, {
                                  featureChoices: {
                                    ...(entry.featureChoices || {}),
                                    explorer: {
                                      ...(entry.featureChoices?.explorer || {}),
                                      mode: "new",
                                      terrainId: event.target.value,
                                    },
                                  },
                                });
                              } else {
                                updateNestedFeatureChoice(
                                  index,
                                  "explorer",
                                  "terrainId",
                                  event.target.value,
                                );
                              }
                            }}
                          >
                            <option value="">Selecione um terreno</option>
                            {hunterTerrainOptions
                              .filter(([id]) => {
                                const previous =
                                  context.previousExplorerTerrainBonuses;
                                const mode =
                                  classLevel === 3
                                    ? "new"
                                    : entry.featureChoices?.explorer?.mode;
                                if (id === "tormenta" && classLevel < 11) {
                                  return false;
                                }
                                return mode === "improve"
                                  ? Object.hasOwn(previous, id)
                                  : !Object.hasOwn(previous, id);
                              })
                              .map(([id, label]) => (
                                <option key={id} value={id}>
                                  {label}
                                  {context.previousExplorerTerrainBonuses[id]
                                    ? ` (+${context.previousExplorerTerrainBonuses[id]})`
                                    : ""}
                                </option>
                              ))}
                          </select>
                        </label>
                      </div>
                    )}

                  {classId === "knight" && classLevel === 5 && (
                    <label className={styles.field}>
                      <span>Caminho do Cavaleiro</span>
                      <select
                        value={entry.featureChoices?.knightPath || ""}
                        onChange={(event) =>
                          updateFeatureChoice(
                            index,
                            "knightPath",
                            event.target.value,
                          )
                        }
                      >
                        <option value="">Selecione o caminho</option>
                        <option value="bastion">Bastião</option>
                        <option value="mount">Montaria</option>
                      </select>
                    </label>
                  )}

                  {classId === "paladin" && classLevel === 5 && (
                    <label className={styles.field}>
                      <span>Bênção da Justiça</span>
                      <select
                        value={entry.featureChoices?.paladinBlessing || ""}
                        onChange={(event) =>
                          updateFeatureChoice(
                            index,
                            "paladinBlessing",
                            event.target.value,
                          )
                        }
                      >
                        <option value="">Selecione a bênção</option>
                        <option value="sacred-aegis">Égide Sagrada</option>
                        <option value="sacred-mount">Montaria Sagrada</option>
                      </select>
                    </label>
                  )}

                  {index > 0 && (
                    <button
                      type="button"
                      className={styles.removeButton}
                      onClick={() =>
                        setLevels((current) =>
                          current.filter(
                            (_, levelIndex) => levelIndex !== index,
                          ),
                        )
                      }
                    >
                      Remover este nível e os posteriores
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          <button
            type="button"
            className={styles.addButton}
            disabled={levels.length >= 20}
            onClick={() =>
              setLevels((current) => [
                ...current,
                {
                  classId:
                    current[current.length - 1]?.classId || draft.classId,
                },
              ])
            }
          >
            + Adicionar próximo nível
          </button>

          {missingDevotionClasses.length > 0 && (
            <div className={styles.devotionSection}>
              <h3>Devoção pendente</h3>
              <p className={styles.note}>
                {missingDevotionClasses
                  .map((classId) => classes[classId].name)
                  .join(", ")}{" "}
                exige(m) uma escolha de devoção. Faça essa escolha no campo
                Devoção da criação inicial para manter uma única devoção na
                ficha.
              </p>
              <button
                type="button"
                className={styles.addButton}
                onClick={focusDeityField}
              >
                Ir para devoção na criação
              </button>
            </div>
          )}

          {deity && !deityEligibility.eligible && (
            <div className={styles.devotionSection}>
              <h3>Devoção incompatível com a multiclasse</h3>
              <p className={styles.note}>
                {deityEligibility.reason}
                {incompatibleDeityClasses.length > 0 &&
                  ` Classes mais restritas: ${incompatibleDeityClasses
                    .map((classId) => classes[classId].name)
                    .join(", ")}.`}{" "}
                Ajuste a devoção no campo da criação inicial.
              </p>
              <button
                type="button"
                className={styles.addButton}
                onClick={focusDeityField}
              >
                Ajustar devoção na criação
              </button>
            </div>
          )}

          {selectedDeity?.restrictions?.clericMustHaveGivenBirth &&
            classLevels.cleric && (
              <label className={styles.deityPowerOption}>
                <input
                  type="checkbox"
                  checked={Boolean(draft.lenaClericHasGivenBirth)}
                  onChange={(event) =>
                    onDevotionRestrictionChange?.(
                      "lenaClericHasGivenBirth",
                      event.target.checked,
                    )
                  }
                />
                <span>A clériga já deu à luz ao menos uma vez</span>
              </label>
            )}

          {additionalDeityPowerRequired && selectedDeity && (
            <div className={styles.devotionSection}>
              <h3>Poder concedido da multiclasse</h3>
              <p className={styles.note}>
                A habilidade Abençoado do Paladino, assim como a entrada em
                Clérigo ou Druida, exige dois poderes concedidos. Selecione aqui
                o poder adicional da mesma divindade escolhida na criação.
              </p>
              <div className={styles.deityPowerList}>
                <strong>
                  Poderes concedidos ({deityPowers.length}/{deityPowerCount})
                </strong>
                {deityPowerOptions.map((option) => {
                  const selected = deityPowers.includes(option.id);
                  const conflictsWithSelected = hasMutuallyExclusiveSelections(
                    [
                      option.id,
                      ...deityPowers.filter((id) => id !== option.id),
                    ],
                    Object.values(grantedPowers),
                  );
                  const disabled =
                    (!option.eligible ||
                      conflictsWithSelected ||
                      deityPowers.length >= deityPowerCount) &&
                    !selected;
                  return (
                    <label className={styles.deityPowerOption} key={option.id}>
                      <input
                        type="checkbox"
                        checked={selected}
                        disabled={disabled}
                        onChange={(event) =>
                          onDeityPowersChange(
                            event.target.checked
                              ? [...deityPowers, option.id]
                              : deityPowers.filter((id) => id !== option.id),
                          )
                        }
                      />
                      <span>
                        <strong>{option.name}</strong>
                        {!option.eligible && option.missing.length > 0 && (
                          <small>{option.missing.join(", ")}</small>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {spellcastingClasses.length > 0 && (
            <div className={styles.spellSection}>
              <h3>Magias dos níveis seguintes</h3>
              <p className={styles.note}>
                As magias iniciais são escolhidas na criação da ficha. Aqui
                aparecem somente as novas escolhas liberadas pela evolução.
              </p>
              {spellcastingClasses.map(([classId, classLevel]) => {
                const classPath =
                  classChoices[classId]?.magicPath ||
                  classChoices[classId]?.path;
                const spellChoices = getSpellChoicesForClass(
                  classId,
                  levels,
                  classChoices,
                );
                const classStartIndex = levels.findIndex(
                  (entry) => entry.classId === classId,
                );
                const classStartedDuringProgression = classStartIndex > 0;
                const initialSpellChoices = getSpellChoicesForClass(
                  classId,
                  levels.slice(0, classStartIndex + 1),
                  classChoices,
                );
                let spellProgress = null;
                let initialSpellProgress = null;
                let spellProgressError = "";
                const selectedSchools = selectedSchoolsByClass[classId] || [];

                try {
                  spellProgress = getSpellcastingProgress({
                    classId,
                    classLevel,
                    classPath,
                    selectedSchools,
                  });
                  spellProgress.knownSpells +=
                    spellChoices.additionalKnownSpells;
                  initialSpellProgress = getSpellcastingProgress({
                    classId,
                    classLevel: 1,
                    classPath,
                    selectedSchools,
                  });
                  initialSpellProgress.knownSpells +=
                    initialSpellChoices.additionalKnownSpells;
                } catch (error) {
                  spellProgressError = error.message;
                }

                if (!spellProgress || !initialSpellProgress) {
                  return (
                    <div className={styles.spellClass} key={classId}>
                      <h4>{classes[classId].name}</h4>
                      <p className={styles.note}>
                        {classId === "arcanist"
                          ? "Defina o caminho do Arcanista na criação inicial."
                          : classStartedDuringProgression
                            ? "Escolha três escolas para esta nova classe."
                            : "Defina as escolas e as magias iniciais na criação da ficha."}
                      </p>
                      {classStartedDuringProgression &&
                        ["bard", "druid"].includes(classId) && (
                          <SchoolSelection
                            classId={classId}
                            selectedSchools={selectedSchools}
                            onChange={updateSelectedSchools}
                          />
                        )}
                      {spellProgressError && (
                        <p className={styles.error}>{spellProgressError}</p>
                      )}
                    </div>
                  );
                }

                const options = spells.filter(
                  (spell) =>
                    spell.type === spellProgress.type &&
                    spell.circle <= spellProgress.maximumCircle &&
                    (!selectedSchools.length ||
                      selectedSchools.includes(spell.school)),
                );
                const knownSelections = knownSpellsByClass[classId] || [];
                const allKnownSelections = [
                  ...knownSelections.filter(Boolean),
                  ...spellChoices.fixedSpellIds,
                  ...spellChoices.selectedSpellIds,
                ];
                const initialManualSpellCount = classStartedDuringProgression
                  ? 0
                  : Math.max(
                      0,
                      initialSpellProgress.knownSpells -
                        initialSpellChoices.fixedSpellIds.length -
                        initialSpellChoices.selectedSpellIds.length,
                    );
                const currentManualSpellCount = Math.max(
                  0,
                  spellProgress.knownSpells -
                    spellChoices.fixedSpellIds.length -
                    spellChoices.selectedSpellIds.length,
                );
                const additionalManualSpellCount = Math.max(
                  0,
                  currentManualSpellCount - initialManualSpellCount,
                );
                return (
                  <div className={styles.spellClass} key={classId}>
                    <h4>
                      {classes[classId].name} — {classLevel}º nível de classe
                    </h4>
                    <p className={styles.note}>
                      {additionalManualSpellCount} nova(s) magia(s) conhecida(s)
                    </p>
                    {classStartedDuringProgression &&
                      ["bard", "druid"].includes(classId) && (
                        <SchoolSelection
                          classId={classId}
                          selectedSchools={selectedSchools}
                          onChange={updateSelectedSchools}
                        />
                      )}
                    {additionalManualSpellCount > 0 && (
                      <div className={styles.spellGrid}>
                        {Array.from(
                          { length: additionalManualSpellCount },
                          (_, index) => {
                            const selectionIndex =
                              initialManualSpellCount + index;
                            const selectedSpell =
                              knownSelections[selectionIndex] || "";
                            return (
                              <label
                                className={styles.field}
                                key={selectionIndex}
                              >
                                <span>Nova magia conhecida {index + 1}</span>
                                <select
                                  value={selectedSpell}
                                  onChange={(event) =>
                                    updateSpellSelection(
                                      "knownSpellsByClass",
                                      classId,
                                      selectionIndex,
                                      event.target.value,
                                    )
                                  }
                                >
                                  <option value="">Selecione uma magia</option>
                                  {options.map((spell) => (
                                    <option
                                      key={spell.id}
                                      value={spell.id}
                                      disabled={
                                        allKnownSelections.includes(spell.id) &&
                                        selectedSpell !== spell.id
                                      }
                                    >
                                      {spell.name} ({spell.circle}º círculo)
                                    </option>
                                  ))}
                                </select>
                                {!selectedSpell && (
                                  <p className={styles.error}>
                                    Escolha uma magia para este nível.
                                  </p>
                                )}
                              </label>
                            );
                          },
                        )}
                      </div>
                    )}
                    {additionalManualSpellCount === 0 && (
                      <p className={styles.note}>
                        Nenhuma nova escolha de magia neste nível de classe.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className={styles.classFeatureProgression}>
            <h3>Habilidades de classe adquiridas</h3>
            {progression.classFeaturesByLevel
              .filter((entry) => entry.characterLevel > 1)
              .map((entry) => (
                <div key={entry.characterLevel}>
                  <strong>
                    {entry.characterLevel}º nível —{" "}
                    {classes[entry.classId].name} {entry.classLevel}
                  </strong>
                  <span>
                    {entry.features.length
                      ? entry.features
                          .map(
                            (feature) => classFeatureLabels[feature] || feature,
                          )
                          .join(" · ")
                      : "Nenhuma habilidade nova neste nível"}
                  </span>
                </div>
              ))}
            {progression.classFeatureChoicesByLevel
              .filter((choice) => choice.characterLevel > 1)
              .map((choice) => {
                let description = "";
                if (choice.specialistSkillIds) {
                  description = `Especialista: ${choice.specialistSkillIds
                    .map((id) => skills[id]?.name || id)
                    .join(", ")}`;
                } else if (choice.prototype) {
                  description =
                    choice.prototype.type === "superior-item"
                      ? `Protótipo: ${choice.prototype.description}`
                      : `Protótipo alquímico (${(
                          choice.prototype.items || []
                        ).reduce(
                          (total, item) => total + Number(item.price || 0),
                          0,
                        )} T$): ${(choice.prototype.items || [])
                          .map((item) => item.name)
                          .filter(Boolean)
                          .join(", ")}`;
                } else if (choice.explorer) {
                  const terrain =
                    hunterTerrainOptions.find(
                      ([id]) => id === choice.explorer.terrainId,
                    )?.[1] || choice.explorer.terrainId;
                  description = `Explorador: ${terrain} (${choice.explorer.mode === "improve" ? "bônus aprimorado" : "novo terreno"}; bônus atual +${progression.explorerTerrainBonuses?.[choice.explorer.terrainId] || 0})`;
                } else if (choice.knightPath) {
                  description = `Caminho do Cavaleiro: ${choice.knightPath === "bastion" ? "Bastião" : "Montaria"}`;
                } else if (choice.paladinBlessing) {
                  description = `Bênção da Justiça: ${choice.paladinBlessing === "sacred-aegis" ? "Égide Sagrada" : "Montaria Sagrada"}`;
                }
                return (
                  <div key={`choice-${choice.characterLevel}`}>
                    <strong>
                      {choice.characterLevel}º nível —{" "}
                      {classes[choice.classId].name}
                    </strong>
                    <span>{description}</span>
                  </div>
                );
              })}
          </div>

          {Object.keys(progression.explorerTerrainBonuses || {}).length > 0 && (
            <div className={styles.terrainBonuses}>
              <h3>Bônus de Explorador por terreno</h3>
              {Object.entries(progression.explorerTerrainBonuses).map(
                ([terrain, bonus]) => (
                  <span key={terrain}>
                    {hunterTerrainOptions.find(([id]) => id === terrain)?.[1] ||
                      terrain}
                    : +{bonus}
                  </span>
                ),
              )}
              <p className={styles.note}>
                Aplicáveis à Defesa e a Acrobacia, Atletismo, Furtividade,
                Percepção e Sobrevivência quando estiver no terreno escolhido.
              </p>
            </div>
          )}

          {progression.proficiencies?.length > 0 && (
            <div className={styles.proficiencyProgression}>
              <h3>Proficiências</h3>
              <ul>
                {progression.proficiencies.map((proficiency) => (
                  <li key={proficiency}>
                    {proficiencyLabels[proficiency] || proficiency}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {progression.equipmentLoad && (
            <div className={styles.skillProgression}>
              <h3>Equipamentos e carga</h3>
              <p className={styles.note}>
                {progression.equipmentLoad.carriedSpaces} de{" "}
                {progression.equipmentLoad.carryingCapacity} espaços ocupados.
                {progression.equipmentLoad.overloaded
                  ? " Personagem sobrecarregado: penalidade adicional de −5 nas perícias afetadas e −3 m de deslocamento."
                  : " Carga dentro do limite."}
              </p>
              <p className={styles.note}>
                Penalidade de armadura total:{" "}
                {progression.equipmentLoad.armorPenalty}. Defesa dos
                equipamentos: +
                {progression.equipmentLoad.armorDefense +
                  progression.equipmentLoad.shieldDefense}
                . Deslocamento terrestre final:{" "}
                {progression.stats?.movement?.land ?? "—"} m.
              </p>
            </div>
          )}

          <div className={styles.skillProgression}>
            <h3>Perícias na progressão</h3>
            <p className={styles.note}>
              O bônus acompanha o nível total do personagem; treinamentos
              adquiridos por poderes também são considerados.
            </p>
            <div className={styles.skillGrid}>
              {Object.values(skills).map((skill) => {
                const score = progression.skillScores?.[skill.id];
                const trained = progression.trainedSkills?.includes(skill.id);
                if (score === null || score === undefined) {
                  return null;
                }
                return (
                  <div key={skill.id}>
                    <span>{skill.name}</span>
                    <strong>
                      {score > 0 ? "+" : ""}
                      {score}
                    </strong>
                    <small>{trained ? "Treinada" : "Não treinada"}</small>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={progression.valid ? styles.valid : styles.errors}>
            <strong>
              {progression.valid
                ? "Progressão válida"
                : "A progressão precisa de ajustes"}
            </strong>
            {progression.errors.length > 0 && (
              <ul>
                {progression.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            )}
            {progression.valid && (
              <p>
                Atributos atualizados:{" "}
                {ATTRIBUTE_IDS.map(
                  (id) =>
                    `${ATTRIBUTE_LABELS[id]} ${currentAttributes[id] ?? 0}`,
                ).join(" · ")}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default CharacterProgression;

import { ATTRIBUTE_IDS, CHARACTER_TIERS } from "./constants.js";
import { skills as skillsCatalog } from "@/features/character-sheet/lib/rules/data/skills.js";
import {
  SURAGGEL_ELF_ABILITIES,
  SURAGGEL_HERITAGE_ELEMENT_TYPES,
  SURAGGEL_HERITAGE_FORMS,
  suraggelHeritagesById,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/suraggel-heritages.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { getOriginEffects } from "./origin-effects.js";

const unique = (values) => new Set(values).size === values.length;

export const SURAGGEL_ARCANE_FIRST_CIRCLE_SPELLS = Object.freeze(
  spells.filter(({ type, circle }) => type === "arcane" && circle === 1),
);

export const SURAGGEL_EXOTIC_WEAPONS = Object.freeze(
  weapons.filter(({ proficiency }) => proficiency === "exotic"),
);

/** A raça escolheu uma herança planar? (só vale para o suraggel) */
export function getSuraggelHeritage(raceId, raceSelections = {}) {
  return raceId === "suraggel"
    ? suraggelHeritagesById[raceSelections?.heritage] || null
    : null;
}

/**
 * Valida a herança escolhida e suas opções. Devolve mensagens de erro.
 */
export function validateSuraggelHeritage(raceSelections = {}) {
  const heritageId = raceSelections.heritage;

  if (!heritageId) {
    return [];
  }

  const heritage = suraggelHeritagesById[heritageId];

  if (!heritage) {
    return ["Escolha uma herança planar válida para o suraggel."];
  }

  const options = raceSelections.heritageOptions || {};
  const name = heritage.name;
  const type = heritage.options?.type;

  switch (type) {
    case "attribute":
      return ATTRIBUTE_IDS.includes(options.attribute)
        ? []
        : [`Informe o atributo sorteado para a ${name}.`];

    case "form":
      return heritage.options.forms.includes(options.form)
        ? []
        : [`Escolha a forma selvagem da ${name}.`];

    case "skills": {
      const chosen = options.skills;
      const allowed = heritage.options.skillIds;

      if (
        !Array.isArray(chosen) ||
        chosen.length !== heritage.options.count ||
        !unique(chosen) ||
        chosen.some(
          (skillId) =>
            !Object.hasOwn(skillsCatalog, skillId) ||
            (allowed && !allowed.includes(skillId)),
        )
      ) {
        return [
          `Escolha ${heritage.options.count} perícias diferentes para a ${name}.`,
        ];
      }

      return [];
    }

    case "spell": {
      const spell = SURAGGEL_ARCANE_FIRST_CIRCLE_SPELLS.find(
        ({ id }) => id === options.spellId,
      );

      if (!spell) {
        return [`Escolha uma magia arcana de 1º círculo para a ${name}.`];
      }

      return ["intelligence", "charisma"].includes(options.attribute)
        ? []
        : [`Escolha Inteligência ou Carisma como atributo-chave da ${name}.`];
    }

    case "elfAbility":
      return SURAGGEL_ELF_ABILITIES.includes(options.ability)
        ? []
        : [`Escolha a habilidade élfica da ${name}.`];

    case "weapons": {
      if (options.mode === "martial") {
        return [];
      }

      const ids = options.weaponIds;

      return options.mode === "exotic" &&
        Array.isArray(ids) &&
        ids.length === 2 &&
        unique(ids) &&
        ids.every((id) =>
          SURAGGEL_EXOTIC_WEAPONS.some((weapon) => weapon.id === id),
        )
        ? []
        : [`Escolha armas marciais ou duas armas exóticas para a ${name}.`];
    }

    default:
      return [];
  }
}

/**
 * Efeitos numéricos da herança planar, no formato de `getOriginEffects`
 * (somam-se aos demais com `combineOriginEffects`).
 *
 * @param {string} raceId
 * @param {object} raceSelections escolhas de raça (`heritage`, `heritageOptions`)
 * @param {{level?: number}} context
 */
export function getSuraggelHeritageEffects(
  raceId,
  raceSelections = {},
  { level = 1 } = {},
) {
  const result = getOriginEffects(null);
  const heritage = getSuraggelHeritage(raceId, raceSelections);

  if (!heritage || validateSuraggelHeritage(raceSelections).length > 0) {
    return { ...result, loadCapacityBonus: 0 };
  }

  const options = raceSelections.heritageOptions || {};
  const effects = heritage.effects || {};
  const add = (skillId, bonus) => {
    result.skillBonuses[skillId] = (result.skillBonuses[skillId] || 0) + bonus;
  };

  for (const [skillId, bonus] of Object.entries(effects.skillBonuses || {})) {
    add(skillId, bonus);
  }

  if (effects.skillBonusChosen) {
    for (const skillId of options.skills || []) {
      add(skillId, effects.skillBonusChosen);
    }
  }

  result.defenseBonus += effects.defenseBonus || 0;
  result.additionalMana += effects.additionalMana || 0;

  if (effects.elementalReduction) {
    for (const damageType of SURAGGEL_HERITAGE_ELEMENT_TYPES) {
      result.damageReductionByType[damageType] = effects.elementalReduction;
    }
  }

  if (effects.hitPointsPerTier) {
    const tierIndex = Math.max(
      1,
      CHARACTER_TIERS.findIndex(
        ({ minLevel, maxLevel }) => level >= minLevel && level <= maxLevel,
      ) + 1,
    );

    result.hitPoints += effects.hitPointsPerTier * tierIndex;
  }

  if (effects.attackBonus) {
    result.weaponAttackBonuses.push({
      attack: effects.attackBonus,
      label: heritage.name,
    });
  }

  if (heritage.id === "werra") {
    if (options.mode === "martial") {
      result.proficiencies.push("martial-weapons");
    } else {
      result.weaponProficiencies.push(...(options.weaponIds || []));
    }
  }

  if (heritage.id === "nivenciuen") {
    if (options.ability === "grace-of-glorienn") {
      result.movement += 3;
    } else if (options.ability === "magical-blood") {
      result.additionalMana += Math.max(1, level);
    }
  }

  return { ...result, loadCapacityBonus: effects.loadCapacityBonus || 0 };
}

export { SURAGGEL_HERITAGE_FORMS };

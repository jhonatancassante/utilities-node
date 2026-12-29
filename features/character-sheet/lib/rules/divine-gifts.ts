import {
  PLAYER_DIVINE_NATURE,
  divineGifts,
  maxDivineGifts,
  type DivineGift,
  type DivineGiftEffects,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import { ATTRIBUTE_IDS } from "./constants.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";
import type { OwnedPower, PowerChoiceOptions } from "./progression.ts";
import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";

export { PLAYER_DIVINE_NATURE, maxDivineGifts };

/**
 * Efeitos calculáveis das dádivas de um deus menor jogador. Benefícios de
 * dádivas contam como bônus de estruturas (não se acumulam com bases etc.),
 * regra que a ficha não modela. `status` vai de 1 a 5 (0 = não é deus menor).
 */
export function getDivineGiftEffects(
  status = 0,
  giftChoices: readonly OwnedPower[] = [],
) {
  const result: {
    defense: number;
    mana: number;
    hitPoints: number;
    savingThrows: number;
    skillBonuses: SkillBonuses;
  } = {
    defense: 0,
    mana: 0,
    hitPoints: 0,
    savingThrows: 0,
    skillBonuses: {},
  };

  if (!status) {
    return result;
  }

  for (const { id, options = {} } of giftChoices) {
    const effects: DivineGiftEffects = divineGifts[id]?.effects || {};
    result.defense += effects.defense || 0;
    result.savingThrows += effects.savingThrows || 0;
    result.mana += (effects.manaPerStatus || 0) * status;
    result.hitPoints += (effects.hitPointsPerStatus || 0) * status;
    if (effects.insightPerStatus) {
      result.skillBonuses.insight =
        (result.skillBonuses.insight || 0) + effects.insightPerStatus * status;
    }
    if (effects.skillBonus && options.skillId) {
      result.skillBonuses[options.skillId] =
        (result.skillBonuses[options.skillId] || 0) + effects.skillBonus;
    }
  }

  return result;
}

/**
 * Valida a escolha de uma dádiva: status divino, limite de dádivas (duas por
 * status) e as informações extras de cada uma. Devolve a mensagem de erro ou
 * `null`.
 */
export function validateDivineGiftChoice(
  gift: DivineGift,
  options: PowerChoiceOptions = {},
  {
    status = 0,
    previousChoices = [],
    trainedSkills = [],
  }: {
    status?: number;
    previousChoices?: readonly OwnedPower[];
    trainedSkills?: string[];
  } = {},
): string | null {
  if (!status) {
    return "Dádivas exigem um personagem que seja deus menor (status divino 1 a 5).";
  }

  if (previousChoices.length >= maxDivineGifts(status)) {
    return `Com status divino ${status}, o deus menor pode ter no máximo ${maxDivineGifts(status)} dádivas.`;
  }

  const same = previousChoices.filter(({ id }) => id === gift.id);

  if (gift.option?.kind === "attribute") {
    if (!ATTRIBUTE_IDS.includes(options.attributeId as AttributeId)) {
      return "Escolha o atributo que receberá +1.";
    }
  }

  if (gift.option?.kind === "skill") {
    const skillId = options.skillId;
    if (
      !skills[skillId as string] ||
      ["fight", "aim"].includes(skillId as string)
    ) {
      return "Escolha uma perícia válida, exceto Luta e Pontaria.";
    }
    if (same.some((choice) => choice.options?.skillId === skillId)) {
      return "Escolha uma perícia diferente das já escolhidas para esta dádiva.";
    }
  }

  if (gift.option?.kind === "skills") {
    const skillIds = options.skillIds;
    if (
      !Array.isArray(skillIds) ||
      skillIds.length < 1 ||
      skillIds.length > 3 ||
      new Set(skillIds).size !== skillIds.length ||
      skillIds.some(
        (skillId) => !skills[skillId] || trainedSkills.includes(skillId),
      )
    ) {
      return "Escolha de uma a três perícias ainda não treinadas.";
    }
  }

  if (gift.option?.kind === "spell") {
    const spell = spells.find(({ id }) => id === options.spellId);
    const circle = Math.min(same.length + 1, status);
    if (!spell || spell.type !== "divine" || spell.circle > circle) {
      return `Escolha uma magia divina de até ${circle}º círculo para este Milagre.`;
    }
  }

  return null;
}

// Círculo máximo de magias de um personagem, considerando os Milagres.
export function getMiracleCircle(
  status = 0,
  giftChoices: readonly OwnedPower[] = [],
) {
  const miracles = giftChoices.filter(({ id }) => id === "dadiva-milagre");
  return Math.min(miracles.length, status);
}

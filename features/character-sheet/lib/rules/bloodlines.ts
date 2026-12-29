import { sorcererBloodlines } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import type { BloodlineChoices } from "./creation-draft.ts";
import type { ClassChoicesById } from "./progression.ts";

export type BloodlineTier = "basic" | "improved" | "superior";

const BLESSED_MAXIMUM_CIRCLE = Object.freeze({
  basic: 1,
  improved: 3,
  superior: 5,
});

/** Patamar da herança a partir dos poderes de arcanista escolhidos. */
export function getBloodlineTier(
  arcanistPowerIds: readonly string[] = [],
): BloodlineTier {
  return arcanistPowerIds.includes("superior-heritage")
    ? "superior"
    : arcanistPowerIds.includes("improved-heritage")
      ? "improved"
      : "basic";
}

/**
 * Magias que a linhagem fixa entre as conhecidas (`fixedSpellIds`, cada uma
 * conta como uma magia conhecida a mais) e as de outro tipo que o feiticeiro
 * pode aprender por causa dela (`allowedSpellIds`).
 */
export function getBloodlineSpellAccess(
  classChoices: ClassChoicesById = {},
  tier: BloodlineTier = "basic",
): { fixedSpellIds: string[]; allowedSpellIds: string[] } {
  const arcanist = classChoices.arcanist || {};
  const choices = arcanist.bloodlineChoices || {};
  const fixedSpellIds = choices.spellId ? [choices.spellId] : [];

  if (arcanist.bloodlineId === "fey") {
    return { fixedSpellIds, allowedSpellIds: fixedSpellIds };
  }

  if (arcanist.bloodlineId === "blessed") {
    const maximumCircle = BLESSED_MAXIMUM_CIRCLE[tier] || 1;

    return {
      fixedSpellIds,
      allowedSpellIds: [
        ...new Set(
          spells
            .filter(
              (spell) =>
                spell.type === "divine" && spell.circle <= maximumCircle,
            )
            .map(({ id }) => id),
        ),
      ],
    };
  }

  return { fixedSpellIds: [], allowedSpellIds: [] };
}

/** Poder concedido da linhagem abençoada (a partir do 2º nível de arcanista). */
export function getBloodlineGrantedPowerIds(
  classChoices: ClassChoicesById = {},
  classLevel = 1,
) {
  const arcanist = classChoices.arcanist || {};
  const powerId = arcanist.bloodlineChoices?.powerId;

  return arcanist.bloodlineId === "blessed" && powerId && classLevel >= 2
    ? [powerId]
    : [];
}

type SorcererBloodlineInput = {
  bloodlineId?: string;
  tier?: BloodlineTier;
  classLevel?: number;
  characterChoices?: BloodlineChoices & {
    hasImprovedHeritage?: boolean;
    wisdom?: number;
    tormentaPowerCount?: number;
  };
  knownSpellIds?: string[];
};

export function resolveSorcererBloodline({
  bloodlineId,
  tier = "basic",
  classLevel = 1,
  characterChoices = {},
  knownSpellIds = [],
}: SorcererBloodlineInput) {
  const bloodline = sorcererBloodlines[bloodlineId as string];

  if (!bloodline) {
    return {
      valid: false,
      errors: ["Escolha uma linhagem sobrenatural válida."],
    };
  }
  if (!["basic", "improved", "superior"].includes(tier)) {
    return { valid: false, errors: ["Patamar de linhagem inválido."] };
  }

  const errors: string[] = [];
  const selected = { bloodlineId, tier };

  if (tier === "improved" && classLevel < 6) {
    errors.push("A herança aprimorada exige pelo menos 6 níveis de arcanista.");
  }
  if (tier === "superior" && classLevel < 11) {
    errors.push("A herança superior exige pelo menos 11 níveis de arcanista.");
  }
  if (tier === "superior" && !characterChoices.hasImprovedHeritage) {
    errors.push("A herança superior exige Herança Aprimorada.");
  }

  if (
    bloodlineId === "draconic" &&
    !bloodline.damageTypes!.includes(characterChoices.damageType as string)
  ) {
    errors.push("Escolha um tipo de dano válido para a linhagem dracônica.");
  }

  if (bloodlineId === "fey" && tier === "basic") {
    const selectedSpell = spells.find(
      (spell) => spell.id === characterChoices.spellId,
    );
    if (
      !selectedSpell ||
      selectedSpell.circle !== 1 ||
      !["enchantment", "illusion"].includes(selectedSpell.school)
    ) {
      errors.push(
        "Escolha uma magia arcana ou divina de 1º círculo de Encantamento ou Ilusão.",
      );
    }
  }

  if (bloodlineId === "blessed") {
    const deity = deities[characterChoices.deityId as string];
    const divineSpell = (id: string | undefined, circle: number) =>
      spells.some(
        (spell) =>
          spell.id === id && spell.type === "divine" && spell.circle === circle,
      );

    if (!deity || deity.minor) {
      errors.push("Escolha um deus maior para a linhagem abençoada.");
    }
    if (!divineSpell(characterChoices.spellId, 1)) {
      errors.push("Escolha uma magia divina de 1º círculo.");
    }
    if (classLevel >= 2) {
      const grantedPowers = deity?.grantedPowers || [];

      if (!grantedPowers.includes(characterChoices.powerId as string)) {
        errors.push(
          "Escolha um poder concedido do deus da linhagem abençoada (com aprovação do mestre).",
        );
      }
    }
    if (tier === "superior") {
      const wisdom = Math.max(0, characterChoices.wisdom || 0);
      const maximumCircle = Math.min(
        wisdom,
        Math.min(5, 1 + Math.floor((classLevel - 1) / 4)),
      );

      for (const [circle, spellId] of Object.entries(
        characterChoices.superiorSpellIds || {},
      )) {
        if (!spellId) {
          continue;
        }
        if (Number(circle) > maximumCircle) {
          errors.push(
            `A magia divina do ${circle}º círculo excede o limite dado pela Sabedoria.`,
          );
        } else if (!divineSpell(spellId, Number(circle))) {
          errors.push(
            `Escolha uma magia divina do ${circle}º círculo para a herança superior.`,
          );
        }
      }
    }
  }

  if (bloodlineId === "red" && tier === "improved") {
    if (
      !Array.isArray(characterChoices.spellIds) ||
      characterChoices.spellIds.length !== characterChoices.tormentaPowerCount
    ) {
      errors.push("Escolha uma magia para cada poder da Tormenta que possuir.");
    } else if (
      new Set(characterChoices.spellIds).size !==
      characterChoices.spellIds.length
    ) {
      errors.push(
        "As magias escolhidas para a linhagem rubra devem ser diferentes.",
      );
    } else if (
      characterChoices.spellIds.some(
        (id) => !spells.some((spell) => spell.id === id),
      )
    ) {
      errors.push("Escolha magias válidas para a linhagem rubra.");
    } else if (
      characterChoices.spellIds.some((id) => !knownSpellIds.includes(id))
    ) {
      errors.push(
        "As magias da linhagem rubra devem estar entre as magias conhecidas do personagem.",
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? selected : null,
    rules: bloodline[tier],
  };
}

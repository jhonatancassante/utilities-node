import { CHARACTER_TIERS } from "./constants.ts";
import { getFundamentalistDogmaKinds } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/fundamentalist-dogmas.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import type { Deity } from "@/features/character-sheet/lib/rules/data/deities.ts";

export type BroadDevotion = "pantheon" | "good" | "arton";

// Formas de devoção ampla (Deuses de Arton, p. 11): o clérigo e o frade do
// Panteão, o druida de Arton e o paladino do bem não têm poderes concedidos e,
// em compensação, recebem +2 PM por patamar.
export const BROAD_DEVOTION_CLASS_IDS: Readonly<
  Record<BroadDevotion, string[]>
> = Object.freeze({
  pantheon: ["cleric", "friar"],
  good: ["paladin"],
  arton: ["druid"],
});

export const BROAD_DEVOTION_NAMES: Readonly<Record<BroadDevotion, string>> =
  Object.freeze({
    pantheon: "Panteão",
    good: "bem",
    arton: "Arton",
  });

// Arma preferida das formas de devoção ampla (o paladino do bem não tem).
export const BROAD_DEVOTION_FAVORED_WEAPONS: Readonly<
  Partial<Record<BroadDevotion, string>>
> = Object.freeze({
  pantheon: "mace",
  arton: "sickle",
});

const FUNDAMENTALIST_POWER_CATEGORIES: Readonly<
  Record<BroadDevotion, string[] | null>
> = Object.freeze({
  pantheon: ["combat", "destiny"],
  good: ["combat", "destiny"],
  arton: null,
});

type BroadDevotionInput = {
  worshipPantheon?: boolean;
  worshipGood?: boolean;
  worshipArton?: boolean;
};

export function getBroadDevotion({
  worshipPantheon = false,
  worshipGood = false,
  worshipArton = false,
}: BroadDevotionInput = {}): BroadDevotion | null {
  if (worshipPantheon) {
    return "pantheon";
  }
  if (worshipGood) {
    return "good";
  }
  if (worshipArton) {
    return "arton";
  }

  return null;
}

// +2 PM por patamar de jogo (Iniciante conta como o primeiro).
export function getBroadDevotionMana(
  broadDevotion: BroadDevotion | null,
  characterLevel = 1,
) {
  if (!broadDevotion) {
    return 0;
  }

  const tierIndex = CHARACTER_TIERS.findIndex(
    ({ minLevel, maxLevel }) =>
      characterLevel >= minLevel && characterLevel <= maxLevel,
  );

  return 2 * (Math.max(tierIndex, 0) + 1);
}

type FundamentalistReward =
  { type: "granted" } | { type: "power"; categories: string[] | null };

// O fundamentalista recebe um poder concedido a mais; na devoção ampla, que
// não tem poderes concedidos, recebe um poder de combate ou de destino (Panteão
// e bem) ou um poder geral (Arton).
export function getFundamentalistReward({
  deityId,
  broadDevotion,
}: {
  deityId: string;
  broadDevotion: BroadDevotion | null;
}): FundamentalistReward | null {
  if (deityId) {
    return { type: "granted" };
  }

  if (broadDevotion) {
    return {
      type: "power",
      categories: FUNDAMENTALIST_POWER_CATEGORIES[broadDevotion],
    };
  }

  return null;
}

type DevotionExtrasInput = {
  classIds?: string[];
  deityId?: string;
  worshipPantheon?: boolean;
  worshipGood?: boolean;
  worshipArton?: boolean;
  fundamentalist?: boolean;
  fundamentalistDogmaKind?: string;
  fundamentalistPowerId?: string;
};

export function validateDevotionExtras({
  classIds = [],
  deityId = "",
  worshipPantheon = false,
  worshipGood = false,
  worshipArton = false,
  fundamentalist = false,
  fundamentalistDogmaKind = "",
  fundamentalistPowerId = "",
}: DevotionExtrasInput = {}) {
  const errors: string[] = [];
  const forms = [worshipPantheon, worshipGood, worshipArton].filter(Boolean);

  if (forms.length > 1) {
    errors.push("Escolha apenas uma forma de devoção.");
  }

  if (worshipArton && !classIds.includes("druid")) {
    errors.push("A opção de cultuar Arton é exclusiva do Druida.");
  }

  if (deityId && worshipArton) {
    errors.push("Escolha uma divindade ou uma forma de culto, não ambos.");
  }

  if (!fundamentalist) {
    if (fundamentalistPowerId) {
      errors.push("O poder extra só existe para fundamentalistas.");
    }
    if (fundamentalistDogmaKind) {
      errors.push("O dogma só existe para fundamentalistas.");
    }

    return errors;
  }

  const broadDevotion = getBroadDevotion({
    worshipPantheon,
    worshipGood,
    worshipArton,
  });
  const reward = getFundamentalistReward({ deityId, broadDevotion });

  if (!reward) {
    errors.push(
      "Só é possível ser fundamentalista com uma divindade ou uma forma de devoção.",
    );

    return errors;
  }

  if (reward.type === "granted") {
    if (fundamentalistPowerId) {
      errors.push(
        "O fundamentalista devoto de uma divindade recebe um poder concedido, não um poder extra.",
      );
    }

    const dogmaKinds = getFundamentalistDogmaKinds(deityId);
    const ownKind = classIds.includes("paladin")
      ? "paladin"
      : classIds.includes("druid")
        ? "druid"
        : classIds.some((id) => ["cleric", "friar"].includes(id))
          ? "priest"
          : null;

    if (ownKind) {
      if (fundamentalistDogmaKind && fundamentalistDogmaKind !== ownKind) {
        errors.push("O dogma deve ser o da sua classe.");
      }
    } else if (!dogmaKinds.includes(fundamentalistDogmaKind)) {
      errors.push(
        "Escolha o dogma fundamentalista (sacerdote, druida ou paladino).",
      );
    }

    return errors;
  }

  const power = generalPowers[fundamentalistPowerId];

  if (!power) {
    errors.push("Escolha o poder extra do fundamentalista.");
  } else if (reward.categories && !reward.categories.includes(power.category)) {
    errors.push(
      "O poder extra do fundamentalista deve ser de combate ou de destino.",
    );
  }

  return errors;
}

// Classes que recebem dois poderes concedidos. Espera os ids de
// `getDevotionClassId`: o Santo entra como Paladino.
export function hasTwoGrantedPowers(
  devotionClassIds: readonly (string | null)[],
) {
  return devotionClassIds.some((classId) =>
    ["paladin", "cleric", "druid", "friar"].includes(classId!),
  );
}

/**
 * Deuses menores (Deuses de Arton, p. 231) oferecem um único poder concedido.
 * Quem pertence a uma classe que normalmente teria dois recebe, no lugar do
 * segundo, PM adicionais iguais a 1 + o status divino do deus, limitados ao
 * nível de personagem.
 */
export function getMinorDeityMana(
  deity: Deity | null | undefined,
  characterLevel = 1,
  hasTwoPowers?: boolean,
) {
  if (!deity?.minor || !hasTwoPowers) {
    return 0;
  }

  return Math.max(0, Math.min(characterLevel, 1 + (deity.divineStatus || 0)));
}

type RequiredGrantedPowerCountInput = {
  deity?: Deity | null;
  hasTwoPowers?: boolean;
  fundamentalist?: boolean;
};

// Quantidade de poderes concedidos exigida pela divindade e pelas classes.
export function getRequiredGrantedPowerCount({
  deity,
  hasTwoPowers,
  fundamentalist = false,
}: RequiredGrantedPowerCountInput) {
  if (deity?.minor) {
    return 1;
  }

  return (hasTwoPowers ? 2 : 1) + (fundamentalist ? 1 : 0);
}

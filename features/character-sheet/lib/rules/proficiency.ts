import { BROAD_DEVOTION_FAVORED_WEAPONS } from "./devotion.ts";
import type { Armor } from "@/features/character-sheet/lib/rules/data/armors.ts";
import {
  classPowers,
  type ClassPower,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import {
  resolveRaceVariant,
  type RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  stoneAxeWeaponIds,
  type Weapon,
} from "@/features/character-sheet/lib/rules/data/weapons.ts";

// Proficiências do personagem e o que acontece sem elas (Tormenta20, p. 142 e
// 152): atacar com arma sem proficiência impõe –5 nos testes de ataque; vestir
// armadura ou empunhar escudo sem saber usar aplica a penalidade de armadura
// em todas as perícias baseadas em Força e Destreza.

export const WEAPON_PROFICIENCY_PENALTY = -5;

// Opções do poder Proficiência (p. 129): armas marciais, armas de fogo,
// armaduras pesadas ou escudos; armas exóticas só para quem já tem armas
// marciais.
export const CHOOSABLE_PROFICIENCIES: readonly string[] = Object.freeze([
  "martial-weapons",
  "firearms",
  "heavy-armor",
  "shields",
  "exotic-weapons",
]);

// Proficiências do personagem: categorias (`martial-weapons`, `firearms`,
// `heavy-armor`, ...) e armas específicas.
export type Proficiencies = { categories: Set<string>; weapons: Set<string> };

/**
 * Soma às proficiências da classe as comuns a todas (armas simples e armaduras
 * leves), que o Machado de Pedra não recebe.
 */
export function withCommonProficiencies(base: string[] = []) {
  return [
    ...new Set(
      base.includes("stone-axe-weapons")
        ? base
        : ["simple-weapons", "light-armor", ...base],
    ),
  ];
}

export function getChoosableProficiencies(owned: string[] = []) {
  return CHOOSABLE_PROFICIENCIES.filter(
    (proficiency) =>
      !owned.includes(proficiency) &&
      (proficiency !== "exotic-weapons" || owned.includes("martial-weapons")),
  );
}

// Armas tradicionais anãs que a Tradição de Heredrimm trata como simples.
const DWARVEN_TRADITION_WEAPONS: Readonly<Record<string, string[]>> =
  Object.freeze({
    axes: ["handaxe", "battleaxe", "greataxe", "dwarven-axe"],
    hammers: ["warhammer"],
    mauls: ["maul"],
    picks: ["pick"],
  });

const hasEffect = (
  powers: Record<string, string[]>,
  predicate: (effect: NonNullable<ClassPower["effect"]>) => unknown,
) =>
  Object.entries(powers).some(([classId, ids]) =>
    (classPowers[classId] || []).some(
      (power) => ids.includes(power.id) && predicate(power.effect || {}),
    ),
  );

type ProficiencySources = {
  // Categorias já conhecidas (classe, origem e o poder Proficiência), como
  // `simple-weapons` e `shields`, ou o id de uma arma.
  base?: string[];
  raceId?: string | null;
  raceChoices?: RaceSelections;
  // De `getOriginEffects`.
  originEffects?: { weaponProficiencies?: string[] } | null;
  selectedClassPowersByClass?: Record<string, string[]>;
  deityId?: string | null;
  // `pantheon`, `good` ou `arton`.
  broadDevotion?: string | null;
};

// Reúne as proficiências do personagem.
export function collectProficiencies({
  base = [],
  raceId = null,
  raceChoices = {},
  originEffects = null,
  selectedClassPowersByClass = {},
  deityId = null,
  broadDevotion = null,
}: ProficiencySources = {}): Proficiencies {
  const categories = new Set(withCommonProficiencies(base));
  const weapons = new Set([
    ...(categories.has("stone-axe-weapons") ? stoneAxeWeaponIds : []),
    ...(originEffects?.weaponProficiencies || []),
  ]);
  const race = raceId ? resolveRaceVariant(raceId, raceChoices) : null;
  const traits = race?.traits || {};

  for (const group of traits.simpleWeapons || []) {
    for (const weaponId of DWARVEN_TRADITION_WEAPONS[group] || []) {
      weapons.add(weaponId);
    }
  }
  if (traits.firearmProficiency) {
    categories.add("firearms");
  }
  if (traits.martialWeaponProficiency) {
    categories.add("martial-weapons");
  }

  for (const power of Object.entries(selectedClassPowersByClass).flatMap(
    ([classId, ids]) =>
      (classPowers[classId] || []).filter(({ id }) => ids.includes(id)),
  )) {
    const effect = power.effect || {};

    for (const category of (effect.proficiencies || []) as string[]) {
      categories.add(category);
    }
    if (effect.firearmProficiency) {
      categories.add("firearms");
    }
  }

  const favoredWeaponId = deityId
    ? deities[deityId]?.favoredWeapon
    : (BROAD_DEVOTION_FAVORED_WEAPONS as Record<string, string | undefined>)[
        broadDevotion!
      ];

  if (
    favoredWeaponId &&
    hasEffect(
      selectedClassPowersByClass,
      ({ deityFavoredWeaponProficiency }) => deityFavoredWeaponProficiency,
    )
  ) {
    weapons.add(favoredWeaponId);
  }

  return { categories, weapons };
}

function isWeaponProficientAs(
  weapon: Weapon,
  proficiency: string,
  { categories, weapons }: Proficiencies,
) {
  // Uma arma mágica específica é usada como a arma de que ela parte.
  if (
    [weapon.id, weapon.baseId].some(
      (id) => weapons.has(id!) || categories.has(id!),
    )
  ) {
    return true;
  }

  switch (proficiency) {
    case "simple":
      return categories.has("simple-weapons");
    case "martial":
      return (
        categories.has("martial-weapons") ||
        (weapon.group === "melee" && categories.has("martial-melee")) ||
        (weapon.group === "ranged" && categories.has("martial-ranged"))
      );
    case "exotic":
      return categories.has("exotic-weapons");
    case "firearms":
      return categories.has("firearms");
    default:
      return false;
  }
}

/**
 * A arma pode ser usada sem penalidade? Armas que mudam de categoria quando
 * empunhadas de outra forma (espada bastarda, katana) contam como proficientes
 * se o personagem sabe usá-las em qualquer uma das duas formas.
 */
export function isWeaponProficient(
  weapon?: Weapon | null,
  proficiencies?: Proficiencies | null,
) {
  if (!weapon || !proficiencies) {
    return true;
  }

  return (
    isWeaponProficientAs(weapon, weapon.proficiency, proficiencies) ||
    (weapon.alternateUse?.proficiency
      ? isWeaponProficientAs(
          weapon,
          weapon.alternateUse.proficiency,
          proficiencies,
        )
      : false)
  );
}

export function isArmorProficient(
  armor?: Armor | null,
  proficiencies?: Proficiencies | null,
) {
  if (!armor || !proficiencies) {
    return true;
  }

  if (armor.category === "heavy") {
    return proficiencies.categories.has("heavy-armor");
  }

  if (armor.category === "shield") {
    return proficiencies.categories.has("shields");
  }

  return proficiencies.categories.has("light-armor");
}

import type { ClassPowerEntry } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { heroesArcanistPowers } from "./arcanist.ts";
import { heroesBarbarianPowers } from "./barbarian.ts";
import { heroesBardPowers } from "./bard.ts";
import { heroesBuccaneerPowers } from "./buccaneer.ts";
import { heroesClericPowers } from "./cleric.ts";
import { heroesDruidPowers } from "./druid.ts";
import { heroesFighterPowers } from "./fighter.ts";
import { heroesHunterPowers } from "./hunter.ts";
import { heroesInventorPowers } from "./inventor.ts";
import { heroesKnightPowers } from "./knight.ts";
import { heroesNoblePowers } from "./noble.ts";
import { heroesPaladinPowers } from "./paladin.ts";
import { heroesRoguePowers } from "./rogue.ts";
import { heroesWarriorPowers } from "./warrior.ts";

// Novos poderes das classes do Livro Base (Heróis de Arton, pp. 54–77),
// acrescentados à lista de cada classe.
export const heroesClassPowers: Record<string, ClassPowerEntry[]> = {
  arcanist: heroesArcanistPowers,
  barbarian: heroesBarbarianPowers,
  bard: heroesBardPowers,
  buccaneer: heroesBuccaneerPowers,
  cleric: heroesClericPowers,
  druid: heroesDruidPowers,
  fighter: heroesFighterPowers,
  hunter: heroesHunterPowers,
  inventor: heroesInventorPowers,
  knight: heroesKnightPowers,
  noble: heroesNoblePowers,
  paladin: heroesPaladinPowers,
  rogue: heroesRoguePowers,
  warrior: heroesWarriorPowers,
};

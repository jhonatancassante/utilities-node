import { heroesArcanistPowers } from "./arcanist.js";
import { heroesBarbarianPowers } from "./barbarian.js";
import { heroesBardPowers } from "./bard.js";
import { heroesBuccaneerPowers } from "./buccaneer.js";
import { heroesClericPowers } from "./cleric.js";
import { heroesDruidPowers } from "./druid.js";
import { heroesFighterPowers } from "./fighter.js";
import { heroesHunterPowers } from "./hunter.js";
import { heroesInventorPowers } from "./inventor.js";
import { heroesKnightPowers } from "./knight.js";
import { heroesNoblePowers } from "./noble.js";
import { heroesPaladinPowers } from "./paladin.js";
import { heroesRoguePowers } from "./rogue.js";
import { heroesWarriorPowers } from "./warrior.js";

// Novos poderes das classes do Livro Base (Heróis de Arton, pp. 54–77),
// acrescentados à lista de cada classe.
export const heroesClassPowers = {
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

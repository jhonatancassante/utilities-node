import { heroesCombatPowers } from "./combat.js";
import { heroesDestinyPowers } from "./destiny.js";
import { heroesGroupPowers } from "./group.js";
import { heroesMagicPowers } from "./magic.js";
import { heroesRacePowers } from "./race.js";
import { toCatalog } from "./helper.js";

export { heroesTormentaPowers } from "./tormenta.js";

// Poderes gerais de Heróis de Arton (pp. 78–95), por id, para entrar no
// catálogo `generalPowers`.
export const heroesGeneralPowers = toCatalog([
  ...heroesCombatPowers,
  ...heroesDestinyPowers,
  ...heroesMagicPowers,
  ...heroesRacePowers,
  ...heroesGroupPowers,
]);

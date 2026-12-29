import { heroesCombatPowers } from "./combat.ts";
import { heroesDestinyPowers } from "./destiny.ts";
import { heroesGroupPowers } from "./group.ts";
import { heroesMagicPowers } from "./magic.ts";
import { heroesRacePowers } from "./race.ts";
import { toCatalog } from "./helper.ts";

export { heroesTormentaPowers } from "./tormenta.ts";

// Poderes gerais de Heróis de Arton (pp. 78–95), por id, para entrar no
// catálogo `generalPowers`.
export const heroesGeneralPowers = toCatalog([
  ...heroesCombatPowers,
  ...heroesDestinyPowers,
  ...heroesMagicPowers,
  ...heroesRacePowers,
  ...heroesGroupPowers,
]);

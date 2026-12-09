import { SOURCE_BASE_BOOK } from "../sources.js";
import { arcanistPowers } from "./arcanist.js";
import { barbarianPowers } from "./barbarian.js";
import { bardPowers } from "./bard.js";
import { buccaneerPowers } from "./buccaneer.js";
import { clericPowers } from "./cleric.js";
import { druidPowers } from "./druid.js";
import { fighterPowers } from "./fighter.js";
import { friarPowers } from "./friar.js";
import { hunterPowers } from "./hunter.js";
import { inventorPowers } from "./inventor.js";
import { knightPowers } from "./knight.js";
import { noblePowers } from "./noble.js";
import { paladinPowers } from "./paladin.js";
import { roguePowers } from "./rogue.js";
import { warriorPowers } from "./warrior.js";
import { trainerPowers } from "../books/herois-de-arton/class-powers/trainer.js";

// Tabelas auxiliares de cada classe ficam no arquivo da própria classe.
export { arcanistFamiliarOptions, sorcererBloodlines } from "./arcanist.js";
export { barbarianTotems } from "./barbarian.js";
export { clericMassRules } from "./cleric.js";
export { druidAnimalCompanionTypes, druidWildShapeForms } from "./druid.js";
export { friarSanctuaryRules } from "./friar.js";
export { hunterTrapRules } from "./hunter.js";

const classPowerCatalog = {
  arcanist: arcanistPowers,
  bard: bardPowers,
  cleric: clericPowers,
  druid: druidPowers,
  knight: knightPowers,
  warrior: warriorPowers,
  inventor: inventorPowers,
  rogue: roguePowers,
  fighter: fighterPowers,
  noble: noblePowers,
  paladin: paladinPowers,
  barbarian: barbarianPowers,
  buccaneer: buccaneerPowers,
  hunter: hunterPowers,
  friar: friarPowers,
  trainer: trainerPowers,
};

export const classPowers = Object.freeze(
  Object.fromEntries(
    Object.entries(classPowerCatalog).map(([classId, powers]) => [
      classId,
      powers.map((power) => ({
        source: SOURCE_BASE_BOOK,
        ...power,
        description: power.effectDescription,
      })),
    ]),
  ),
);

export function getClassPowers(classId) {
  const powers = classPowers[classId];

  if (!powers) {
    throw new Error(
      `Catálogo de poderes de classe não encontrado: ${classId}.`,
    );
  }

  return powers;
}

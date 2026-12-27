import {
  SOURCE_BASE_BOOK,
  SOURCE_HEROES_OF_ARTON,
} from "@/features/character-sheet/lib/rules/data/sources.js";
import { classVariantDefinitions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-variants.js";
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
import { PERSONAL_BLOW_NEW_EFFECTS } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-powers/warrior.js";
import { heroesClassPowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-powers/index.js";
import { trainerPowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-powers/trainer.js";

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

// Heróis de Arton (p. 68) acrescenta efeitos ao Golpe Pessoal do Livro Base.
function withNewPersonalBlowEffects(power) {
  const list = PERSONAL_BLOW_NEW_EFFECTS.map(
    ({ name, cost, description }) =>
      `${name} (${cost > 0 ? "+" : ""}${cost} PM): ${description}`,
  ).join(" ");
  return `${power.effectDescription} Efeitos adicionais de Heróis de Arton — ${list}`;
}

const baseClassPowers = Object.fromEntries(
  Object.entries(classPowerCatalog).map(([classId, powers]) => [
    classId,
    [...powers, ...(heroesClassPowers[classId] || [])].map((power) => {
      const effectDescription =
        power.id === "personal-blow"
          ? withNewPersonalBlowEffects(power)
          : power.effectDescription;
      return {
        source: SOURCE_BASE_BOOK,
        ...power,
        effectDescription,
        description: effectDescription,
      };
    }),
  ]),
);

// Poder exclusivo do necromante (Heróis de Arton, p. 36).
const lichRitual = {
  id: "lich-ritual",
  name: "Ritual do Lich",
  source: SOURCE_HEROES_OF_ARTON,
  requirements: [
    "class-level:17",
    "power:celebrar-ritual",
    "power:escrever-pergaminho-or-wizard-ink",
    "power:preparar-pocao-or-witch-cauldron",
  ],
  effectDescription:
    "Você aprendeu o Ritual do Lich e pode executar seus passos: o filactério (T$ 20.000) com Profanar, Ligação Sombria, Roubar a Alma e Tranca Arcana; a poção do sono eterno (Ofício alquimista CD 35) com Erupção Glacial, Rogar Maldição e Servo Morto-Vivo; e a transformação em lich (tipo morto-vivo, Int, Sab e Car +1, Con –1, +5 na Defesa e RD 10/mágico, Aura de Medo, Toque Gélido, Filactério e Preço da Não Vida).",
};

// Uma variante usa a lista de poderes da classe básica, menos os que ela
// não pode escolher e os que dependem deles.
function variantPowers(definition) {
  const excluded = new Set(definition.excludedPowerIds || []);
  const isUnavailable = ({ id, requirements = [] }) =>
    excluded.has(id) ||
    requirements.some(
      (requirement) =>
        requirement.startsWith("power:") &&
        requirement
          .slice("power:".length)
          .split("-or-")
          .every((powerId) => excluded.has(powerId)),
    );

  let powers = baseClassPowers[definition.baseClassId];
  // Em cadeia: quem depende de um poder excluído também sai.
  while (powers.some(isUnavailable)) {
    powers.filter(isUnavailable).forEach(({ id }) => excluded.add(id));
    powers = powers.filter(({ id }) => !excluded.has(id));
  }
  powers = powers.map((power) => ({ ...power }));

  return definition.id === "necromancer"
    ? [...powers, { ...lichRitual, description: lichRitual.effectDescription }]
    : powers;
}

export const classPowers = Object.freeze({
  ...baseClassPowers,
  ...Object.fromEntries(
    classVariantDefinitions.map((definition) => [
      definition.id,
      variantPowers(definition),
    ]),
  ),
});

export function getClassPowers(classId) {
  const powers = classPowers[classId];

  if (!powers) {
    throw new Error(
      `Catálogo de poderes de classe não encontrado: ${classId}.`,
    );
  }

  return powers;
}

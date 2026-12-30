import {
  SOURCE_BASE_BOOK,
  SOURCE_HEROES_OF_ARTON,
  type SourceId,
} from "@/features/character-sheet/lib/rules/data/sources.ts";
import {
  classVariantDefinitions,
  type ClassVariantDefinition,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-variants.ts";
import type { AttributeModifiers } from "../attributes.ts";
import { arcanistPowers } from "./arcanist.ts";
import { barbarianPowers } from "./barbarian.ts";
import { bardPowers } from "./bard.ts";
import { buccaneerPowers } from "./buccaneer.ts";
import { clericPowers } from "./cleric.ts";
import { druidPowers } from "./druid.ts";
import { fighterPowers } from "./fighter.ts";
import { friarPowers } from "./friar.ts";
import { hunterPowers } from "./hunter.ts";
import { inventorPowers } from "./inventor.ts";
import { knightPowers } from "./knight.ts";
import { noblePowers } from "./noble.ts";
import { paladinPowers } from "./paladin.ts";
import { roguePowers } from "./rogue.ts";
import { warriorPowers } from "./warrior.ts";
import { PERSONAL_BLOW_NEW_EFFECTS } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-powers/warrior.ts";
import { heroesClassPowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-powers/index.ts";
import { trainerPowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-powers/trainer.ts";

// Tabelas auxiliares de cada classe ficam no arquivo da própria classe.
export { arcanistFamiliarOptions, sorcererBloodlines } from "./arcanist.ts";
export { barbarianTotems } from "./barbarian.ts";
export { clericMassRules } from "./cleric.ts";
export { druidAnimalCompanionTypes, druidWildShapeForms } from "./druid.ts";
export { friarSanctuaryRules } from "./friar.ts";
export { hunterTrapRules } from "./hunter.ts";

const classPowerCatalog: Record<string, ClassPowerEntry[]> = {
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
function withNewPersonalBlowEffects(power: ClassPowerEntry) {
  const list = PERSONAL_BLOW_NEW_EFFECTS.map(
    ({ name, cost, description }) =>
      `${name} (${cost > 0 ? "+" : ""}${cost} PM): ${description}`,
  ).join(" ");
  return `${power.effectDescription} Efeitos adicionais de Heróis de Arton — ${list}`;
}

const baseClassPowers: Record<string, ClassPower[]> = Object.fromEntries(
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
function variantPowers(definition: ClassVariantDefinition): ClassPower[] {
  const excluded = new Set(definition.excludedPowerIds || []);
  const isUnavailable = ({ id, requirements = [] }: ClassPower) =>
    excluded.has(id) ||
    requirements.some(
      (requirement) =>
        requirement.startsWith("power:") &&
        requirement
          .slice("power:".length)
          .split("-or-")
          .every((powerId) => excluded.has(powerId)),
    );

  // Toda variante aponta para uma classe básica do catálogo.
  let powers = baseClassPowers[definition.baseClassId]!;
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

// Só os campos que o motor lê têm tipo; o resto do resumo é livre.
export type ClassPowerEffect = {
  [field: string]: unknown;
  attributeBonus?: number | AttributeModifiers;
  additionalKnownSpells?: number;
  learnOneDivineSpell?: number;
  learnOneSpell?: { circles: number[]; type: string };
  learnSpell?:
    string | { school?: string | string[]; type?: string | string[] };
  manaBonus?: string;
};

export type ClassPower = {
  id: string;
  name: string;
  source: SourceId;
  sourcePage?: number;
  requirements: string[];
  // Resumo do efeito em dados; a ficha mostra `effectDescription`.
  effect?: ClassPowerEffect;
  effectDescription: string;
  description: string;
  repeatable?: boolean;
};

// Poder como cada arquivo de classe o escreve: a fonte padrão é o Livro Base e
// a descrição repete o texto do efeito.
export type ClassPowerEntry = Omit<ClassPower, "source" | "description"> & {
  source?: SourceId;
};

export const classPowers: Readonly<Record<string, ClassPower[]>> =
  Object.freeze({
    ...baseClassPowers,
    ...Object.fromEntries(
      classVariantDefinitions.map((definition) => [
        definition.id,
        variantPowers(definition),
      ]),
    ),
  });

export function getClassPowers(classId: string) {
  const powers = classPowers[classId];

  if (!powers) {
    throw new Error(
      `Catálogo de poderes de classe não encontrado: ${classId}.`,
    );
  }

  return powers;
}

import type {
  AttributeId,
  AttributeModifiers,
  CreatureSize,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type {
  Race,
  RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { heroesRaceDevotees } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/heroes-devotees.ts";

// Novas raças de Heróis de Arton (pp. 8–15): duende, eiradaan, galokk,
// meio-elfo e sátiro. Os ids `duende`, `eiradaan`, `galokk` e `satyr` já
// estavam reservados nas listas de devotos de Deuses de Arton.
const ALL_ATTRIBUTES: readonly AttributeId[] = Object.freeze([
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
]);

const charismaSkills = Object.values(skills)
  .filter(({ attribute }) => attribute === "charisma")
  .map(({ id }) => id);

export const DUENDE_NATURES = Object.freeze(["animal", "vegetable", "mineral"]);
export const DUENDE_SIZES = Object.freeze(["tiny", "small", "medium", "large"]);

// Passo 1 (natureza) e passo 2 (tamanho) do duende, pp. 9–10.
type DuendeNature = { id: string; name: string; description: string };

type DuendeSize = DuendeNature & {
  id: CreatureSize;
  movement: number;
  attributeModifiers: AttributeModifiers;
};

export const duendeNatures: Readonly<Record<string, DuendeNature>> =
  Object.freeze({
    animal: {
      id: "animal",
      name: "Animal",
      description:
        "Você é feito de carne e osso. Recebe +1 em um atributo a sua escolha.",
    },
    vegetable: {
      id: "vegetable",
      name: "Vegetal",
      description:
        "Você é feito de folhas, vinhas, cortiça ou madeira. Natureza Vegetal: é imune a atordoamento e metamorfose, mas é afetado por efeitos que afetam plantas monstruosas (se o efeito não tiver teste de resistência, você tem direito a um teste de Fortitude). Florescer Feérico: uma vez por rodada, pode gastar PM (limitado pela sua Constituição) para curar 2d8 PV por PM gasto no início do seu próximo turno.",
    },
    mineral: {
      id: "mineral",
      name: "Mineral",
      description:
        "Você é feito de material inorgânico, como argila, rocha, cristal ou vidro. Recebe imunidade a efeitos de metabolismo e redução de corte, fogo e perfuração 5, mas não se beneficia de itens da categoria alimentação.",
    },
  });

export const duendeSizes: Readonly<Record<string, DuendeSize>> = Object.freeze({
  tiny: {
    id: "tiny",
    name: "Minúsculo",
    movement: 6,
    attributeModifiers: { strength: -1 },
    description:
      "+5 em Furtividade, –5 em manobras de combate, usa armas reduzidas, deslocamento 6 m e –1 em Força.",
  },
  small: {
    id: "small",
    name: "Pequeno",
    movement: 6,
    attributeModifiers: {},
    description: "+2 em Furtividade, –2 em manobras e deslocamento 6 m.",
  },
  medium: {
    id: "medium",
    name: "Médio",
    movement: 9,
    attributeModifiers: {},
    description: "Sem modificadores por tamanho e deslocamento 9 m.",
  },
  large: {
    id: "large",
    name: "Grande",
    movement: 9,
    attributeModifiers: { dexterity: -1 },
    description:
      "–2 em Furtividade, +2 em manobras, usa armas aumentadas, deslocamento 9 m e –1 em Destreza.",
  },
});

export const DUENDE_GIFT_IDS: readonly string[] = Object.freeze([
  "elemental-affinity",
  "enchant-objects",
  "enchant",
  "invisibility",
  "nature-tongue",
  "curse",
  "more-there-than-here",
  "animal-metamorphosis",
  "prophetic-dreams",
  "speed-of-thought",
  "fey-sight",
  "flight",
]);

// Aplica natureza e tamanho ao duende: tamanho e deslocamento da raça e o
// -1 em Força (Minúsculo) ou Destreza (Grande).
export function resolveDuende(
  race: Race,
  choices: RaceSelections | null = {},
): Race {
  // Tamanho ainda não escolhido não acha nada no catálogo.
  const size = duendeSizes[choices?.duendeSize as string];

  if (!size) {
    return race;
  }

  return {
    ...race,
    attributeModifiers: { ...size.attributeModifiers },
    traits: {
      ...race.traits,
      size: size.id === "medium" ? undefined : size.id,
      movement: size.movement,
    },
  };
}

// O que muda de uma raça para outra; `race` completa o resto.
type RaceDefinition = Omit<Race, "id" | "source" | "name" | "sourcePage">;

const race = (
  id: string,
  name: string,
  sourcePage: number,
  definition: RaceDefinition,
): [id: string, race: Race] => [
  id,
  {
    id,
    source: SOURCE_HEROES_OF_ARTON,
    name,
    ...definition,
    sourcePage,
  },
];

export function createHeroesOfArtonRaces(): Readonly<Record<string, Race>> {
  return Object.freeze(
    Object.fromEntries([
      race("duende", "Duende", 8, {
        attributeModifiers: {},
        flexibleBonuses: { count: 2, allowedAttributes: ALL_ATTRIBUTES },
        features: [
          "duende-fey-nature",
          "duende-gifts",
          "duende-iron-aversion",
          "duende-bell-aversion",
          "duende-taboo",
        ],
        tierPowerChoice: "fairyGifts",
        conditionalChoices: {
          animalAttribute: { choice: "duendeNature", equals: "animal" },
        },
        choices: {
          duendeNature: DUENDE_NATURES,
          duendeSize: DUENDE_SIZES,
          animalAttribute: ALL_ATTRIBUTES,
          fairyGifts: DUENDE_GIFT_IDS,
        },
        traits: { creatureType: "spirit", movement: 9 },
        devotees: heroesRaceDevotees.duende,
      }),
      race("eiradaan", "Eiradaan", 12, {
        attributeModifiers: { wisdom: 2, charisma: 1, strength: -1 },
        features: [
          "eiradaan-fey-essence",
          "eiradaan-instinctive-magic",
          "eiradaan-mystic-senses",
          "eiradaan-song-of-melancholy",
        ],
        traits: {
          creatureType: "spirit",
          twilightVision: true,
          skillAttributes: { mysticism: "wisdom" },
          grantedSpells: [{ id: "visao-mistica", attribute: null }],
        },
        devotees: heroesRaceDevotees.eiradaan,
      }),
      race("galokk", "Galokk", 13, {
        attributeModifiers: { strength: 1, constitution: 1, charisma: -1 },
        flexibleBonuses: { count: 1, allowedAttributes: ALL_ATTRIBUTES },
        features: [
          "galokk-titans-strength",
          "galokk-half-giant",
          "galokk-childhood-among-the-small",
        ],
        traits: {
          creatureType: "humanoid",
          size: "large",
          skillAttributes: { intimidation: "strength" },
          bonusTrainedSkillCount: 1,
        },
        devotees: heroesRaceDevotees.galokk,
      }),
      race("half-elf", "Meio-elfo", 14, {
        attributeModifiers: { intelligence: 1 },
        flexibleBonuses: {
          count: 2,
          allowedAttributes: ALL_ATTRIBUTES.filter(
            (attribute) => attribute !== "constitution",
          ),
        },
        features: [
          "half-elf-inherited-ambition",
          "half-elf-between-two-worlds",
          "half-elf-elven-blood",
        ],
        choices: { generalPower: { label: "Ambição Herdada" } },
        traits: {
          twilightVision: true,
          manaPerOddLevel: 1,
          skillBonuses: Object.fromEntries(
            charismaSkills.map((skillId) => [skillId, 1]),
          ),
          countsAsElf: true,
        },
        devotees: "any",
      }),
      race("satyr", "Sátiro", 15, {
        attributeModifiers: { charisma: 2, dexterity: 1, wisdom: -1 },
        features: [
          "satyr-fey-reveler",
          "satyr-magic-instrumentalist",
          "satyr-butt",
          "satyr-goat-legs",
        ],
        traits: {
          creatureType: "spirit",
          twilightVision: true,
          movement: 12,
          dexterityForAthletics: true,
          skillBonuses: { performance: 2, fortitude: 2 },
          // Só quando empunha um instrumento musical (Instrumentista Mágico).
          grantedSpells: ["amedrontar", "enfeiticar", "hipnotismo", "sono"].map(
            (id) => ({ id, attribute: "charisma" }),
          ),
          naturalWeapon: {
            id: "butt",
            damage: "1d6",
            critical: "x2",
            damageType: "impact",
            extraAttackCost: 1,
            oncePerRound: true,
            requiresOtherWeaponAttack: true,
          },
        },
        devotees: heroesRaceDevotees.satyr,
      }),
    ]),
  );
}

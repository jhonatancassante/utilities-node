import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type {
  BaseRaces,
  Race,
  RaceTraits,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

const ALL_ATTRIBUTES: readonly AttributeId[] = Object.freeze([
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
]);
const NO_CHARISMA = ALL_ATTRIBUTES.filter((a) => a !== "charisma");

const naturalWeapon = (
  id: string,
  damage: string,
  damageType: string,
): NonNullable<RaceTraits["naturalWeapon"]> => ({
  id,
  damage,
  critical: "x2",
  damageType,
  extraAttackCost: 1,
  oncePerRound: true,
  requiresOtherWeaponAttack: true,
});
const FLIGHT = Object.freeze({ movement: 12, costPerRound: 1 });

// O que muda de uma raça para outra; `race` completa o resto.
type RaceDefinition = Omit<Race, "id" | "source" | "name" | "sourcePage">;

// `devotees`: "any" ou ids de divindades (Apêndice A, Tabela A-1).
const race = (
  id: string,
  name: string,
  sourcePage: number,
  definition: RaceDefinition,
): [id: string, race: Race] => [
  id,
  {
    id,
    source: SOURCE_THREATS_OF_ARTON,
    name,
    ...definition,
    sourcePage,
  },
];

// As raças que reaproveitam dados do Livro Base (soterrado e trog anão)
// recebem o catálogo base para copiar o que não muda.
export function createThreatsOfArtonRaces(
  baseRaces: BaseRaces,
): Readonly<Record<string, Race>> {
  const osteon = baseRaces.osteon;
  const trog = baseRaces.trog;
  const golem = baseRaces.golem;
  const moreauHeritages: Record<
    string,
    { attribute: AttributeId; features: string[]; skills?: SkillBonuses }
  > = {
    owl: {
      attribute: "wisdom",
      features: ["moreau-owl-watcher", "moreau-claws", "moreau-owl-wisdom"],
      skills: { perception: 2, will: 2 },
    },
    hyena: {
      attribute: "wisdom",
      features: ["moreau-hyena-fearless", "scent", "moreau-hyena-bite"],
    },
    fox: {
      attribute: "intelligence",
      features: ["moreau-fox-run", "moreau-fox-cunning", "scent"],
    },
    snake: {
      attribute: "intelligence",
      features: [
        "moreau-snake-arboreal",
        "moreau-snake-constrictor",
        "moreau-snake-treacherous",
      ],
      skills: { stealth: 2, diplomacy: 2 },
    },
    buffalo: {
      attribute: "strength",
      features: ["moreau-buffalo-horns", "scent", "moreau-buffalo-charge"],
    },
    rabbit: {
      attribute: "dexterity",
      features: [
        "moreau-rabbit-light-legs",
        "moreau-rabbit-foot",
        "moreau-rabbit-preservation",
      ],
      skills: { perception: 2, reflexes: 2 },
    },
    crocodile: {
      attribute: "constitution",
      features: [
        "moreau-croc-bite",
        "moreau-croc-aquatic",
        "moreau-croc-surge",
      ],
      skills: { stealth: 2 },
    },
    cat: {
      attribute: "charisma",
      features: ["moreau-cat-lives", "moreau-claws", "moreau-cat-senses"],
      skills: { stealth: 2, perception: 2 },
    },
    lion: {
      attribute: "strength",
      features: [
        "moreau-lion-bite",
        "moreau-lion-roar",
        "moreau-lion-royal-senses",
      ],
      skills: { intimidation: 2, perception: 2 },
    },
    wolf: {
      attribute: "charisma",
      features: ["scent", "moreau-wolf-bite", "moreau-wolf-pack"],
    },
    bat: {
      attribute: "dexterity",
      features: [
        "moreau-bat-wings",
        "moreau-bat-night",
        "moreau-bat-echolocation",
      ],
      skills: { stealth: 2, perception: 2 },
    },
    bear: {
      attribute: "constitution",
      features: ["moreau-bear-hug", "scent", "moreau-bear-bite"],
    },
  };

  return Object.freeze(
    Object.fromEntries([
      race("bugbear", "Bugbear", 79, {
        attributeModifiers: { strength: 2, dexterity: 1, charisma: -1 },
        features: [
          "bugbear-powerful-grip",
          "bugbear-savor-dread",
          "bugbear-predator-senses",
        ],
        traits: { scent: true, darkvision: true },
        devotees: ["arsenal", "megalokk", "tenebra"],
      }),
      race("centaur", "Centauro", 105, {
        attributeModifiers: { wisdom: 2, strength: 1, intelligence: -1 },
        features: [
          "centaur-towering",
          "centaur-hooves",
          "centaur-natural-rider",
          "centaur-fear-of-heights",
        ],
        traits: {
          size: "large",
          movement: 12,
          naturalWeapon: naturalWeapon("hooves", "1d8", "impact"),
          shakenAdjacentToFallOfAtLeast: 3,
        },
        devotees: ["allihanna", "megalokk"],
      }),
      race("ceratops", "Ceratops", 265, {
        attributeModifiers: {
          constitution: 2,
          strength: 1,
          dexterity: -1,
          intelligence: -1,
        },
        features: [
          "ceratops-horns",
          "ceratops-pachyderm",
          "ceratops-tribal-role",
          "ceratops-fear-of-heights",
        ],
        traits: {
          size: "large",
          defenseBonus: 1,
          naturalWeapon: naturalWeapon("horns", "1d8", "piercing"),
          bonusTrainedSkillCount: 1,
          bonusTrainedSkillOptions: [
            "medicine",
            "intimidation",
            "craft",
            "survival",
          ],
          shakenAdjacentToFallOfAtLeast: 3,
        },
        devotees: ["allihanna", "arsenal", "azgher", "lena", "megalokk"],
      }),
      race("sea-elf", "Elfo-do-mar", 316, {
        attributeModifiers: { dexterity: 2, constitution: 1, intelligence: -1 },
        features: [
          "sea-elf-ocean-arsenal",
          "sea-elf-water-born",
          "sea-elf-water-dependence",
        ],
        traits: { swimmingMovement: 9, twilightVision: true },
        devotees: ["allihanna", "arsenal", "hyninn", "megalokk", "oceano"],
      }),
      race("finntroll", "Finntroll", 339, {
        attributeModifiers: { intelligence: 2, constitution: 1, strength: -1 },
        features: [
          "finntroll-plant-body",
          "finntroll-arcane-presence",
          "finntroll-plant-regeneration",
          "finntroll-light-intolerance",
        ],
        traits: {
          creatureType: "monster",
          darkvision: true,
          skillBonuses: { mysticism: 2 },
        },
        devotees: "any",
      }),
      race("gnoll", "Gnoll", 115, {
        attributeModifiers: { constitution: 2, wisdom: 1, intelligence: -1 },
        features: ["scent", "bite", "gnoll-opportunist", "gnoll-surrender"],
        traits: {
          scent: true,
          naturalWeapon: naturalWeapon("bite", "1d6", "piercing"),
        },
        devotees: [
          "allihanna",
          "hyninn",
          "marah",
          "megalokk",
          "nimb",
          "tenebra",
        ],
      }),
      race("harpy", "Harpia", 201, {
        attributeModifiers: { dexterity: 2, charisma: 1, intelligence: -1 },
        features: [
          "harpy-vulture-wings",
          "harpy-dungeon-spawn",
          "harpy-terrifying-screech",
          "harpy-raptor-feet",
        ],
        traits: {
          creatureType: "monster",
          movement: 12,
          hoverHeight: 1.5,
          ignoresDifficultTerrain: true,
          immuneToFallDamage: true,
          fallDamageImmunityEndsWhenUnconscious: true,
          flight: FLIGHT,
          darkvision: true,
          skillBonuses: { intimidation: 2, survival: 2 },
        },
        devotees: ["hyninn", "megalokk", "tenebra"],
      }),
      race("hobgoblin", "Hobgoblin", 84, {
        attributeModifiers: { constitution: 2, dexterity: 1, charisma: -1 },
        features: [
          "hobgoblin-art-of-war",
          "hobgoblin-metallurgy",
          "hobgoblin-guerrilla-tactics",
        ],
        traits: {
          darkvision: true,
          fixedTrainedSkills: ["war"],
          martialWeaponProficiency: true,
          skillBonuses: { stealth: 2 },
        },
        devotees: ["arsenal", "megalokk", "tenebra"],
      }),
      race("kallyanach", "Kallyanach", 151, {
        attributeModifiers: {},
        flexibleBonuses: {
          count: 2,
          allowSingleDouble: true,
          allowedAttributes: ALL_ATTRIBUTES,
        },
        features: ["kallyanach-draconic-heritage", "kallyanach-blessings"],
        tierPowerChoice: "dragonBlessings",
        choices: {
          dragonHeritage: [
            "acid",
            "electricity",
            "fire",
            "cold",
            "light",
            "darkness",
          ],
          dragonBlessings: [
            "armament",
            "draconic-wings",
            "elemental-scales",
            "arcane-practice",
            "draconic-senses",
            "dragon-breath",
          ],
        },
        traits: { creatureType: "monster", longevityMultiplier: 2 },
        devotees: ["arsenal", "kallyadranoch", "megalokk", "wynna"],
      }),
      race("kaijin", "Kaijin", 157, {
        attributeModifiers: { strength: 2, constitution: 1, charisma: -2 },
        features: [
          "kaijin-red-carapace",
          "kaijin-tormenta-spawn",
          "kaijin-deformed",
          "kaijin-living-terror",
        ],
        traits: {
          creatureType: "monster",
          damageReduction: { all: 2 },
          resistanceBonusAgainstLefouAndTormenta: 5,
        },
        devotees: ["arsenal", "linwu"],
      }),
      race("kappa", "Kappa", 158, {
        attributeModifiers: { dexterity: 2, constitution: 1, charisma: -1 },
        features: [
          "kappa-water-soul",
          "kappa-shell",
          "kappa-water-cure",
          "kappa-water-bowl",
        ],
        traits: {
          creatureType: "spirit",
          swimmingMovement: 9,
          grantedSpells: [{ id: "curar-ferimentos", attribute: "wisdom" }],
          longevityMultiplier: 2,
        },
        devotees: ["hyninn", "lena", "linwu", "oceano"],
      }),
      race("kobold", "Kobolds", 182, {
        attributeModifiers: { dexterity: 2, strength: -1 },
        features: [
          "kobold-scaly-cluster",
          "kobold-monstrous-pest",
          "kobold-light-sensitivity",
          "kobold-flock-talents",
        ],
        tierPowerChoice: "flockTalents",
        choices: {
          flockTalents: [
            "amontoados",
            "armadilha-terrivel",
            "diferentao",
            "ex-familiar",
            "o-ousado",
            "os-do-fundo",
            "organizadinhos",
            "pestes-oportunistas",
            "somos-explosivos",
            "tatica-de-enxame",
          ],
        },
        traits: {
          creatureType: "monster",
          darkvision: true,
          skillBonuses: { survival: 2 },
        },
        devotees: ["kallyadranoch", "khalmyr", "lena", "megalokk", "tenebra"],
      }),
      race("half-orc", "Meio-Orc", 31, {
        attributeModifiers: { strength: 2 },
        flexibleBonuses: {
          count: 1,
          allowedAttributes: [
            "dexterity",
            "constitution",
            "intelligence",
            "wisdom",
          ],
        },
        features: [
          "half-orc-adaptable",
          "half-orc-depths-creature",
          "half-orc-orc-blood",
        ],
        traits: {
          darkvision: true,
          skillBonuses: { intimidation: 2 },
          bonusTrainedSkillCount: 1,
        },
        devotees: "any",
      }),
      race("mashin", "Mashin", 160, {
        attributeModifiers: { strength: 1, charisma: -1 },
        flexibleBonuses: { count: 2, allowedAttributes: ALL_ATTRIBUTES },
        features: [
          "mashin-chassis",
          "artificial-creature",
          "created-purpose",
          "energy-source",
          "mashin-mechanical-wonder",
        ],
        optionalChoices: ["mechanicalWonder"],
        tierPowerChoice: "mechanicalWonder",
        conditionalChoices: {
          elementalSource: { choice: "energySource", equals: "elemental" },
          sacredSpell: { choice: "energySource", equals: "sacred" },
        },
        choices: {
          energySource: ["alchemical", "elemental", "sacred", "steam"],
          elementalSource: golem.choices!.elementalSource,
          sacredSpell: { circle: 1, type: "divine", attribute: "wisdom" },
          mechanicalWonder: [
            "elemental-adaptation",
            "integrated-weapon",
            "elemental-weapon",
            "aiming-aid",
            "path-of-perfection",
            "repair-channeling",
            "energy-cannon",
            "mana-dynamo",
            "improved-legs",
            "alchemical-reservoir",
          ],
          origin: { allowed: false },
          generalPower: { count: 1 },
        },
        traits: {
          armorDonningTimeHours: 24,
          creatureType: "construct",
          darkvision: true,
          immunities: ["fatigue", "metabolic-effects", "poison"],
          doesNotNeed: ["breathing", "food", "sleep"],
          noBenefitFromMundaneHealing: true,
          noBenefitFromFoodItems: true,
          restRequirement: golem.traits!.restRequirement,
          craftCanReplaceMedicine: true,
          bonusTrainedSkillCount: 2,
          bonusTrainedSkillCountReducedBy: "mechanicalWonder",
          longevity: "indefinite",
        },
        devotees: ["linwu", "tannaToh", "wynna"],
      }),
      race("minauro", "Minauro", 175, {
        attributeModifiers: { strength: 1 },
        flexibleBonuses: { count: 2, allowedAttributes: ALL_ATTRIBUTES },
        features: ["scent", "minauro-open-mind", "minauro-multivalent"],
        choices: { generalPower: { label: "Plurivalente" } },
        traits: {
          scent: true,
          skillBonuses: { diplomacy: 2, investigation: 2 },
        },
        devotees: "any",
      }),
      race("moreau", "Moreau", 303, {
        attributeModifiers: {},
        flexibleBonuses: { count: 2, allowedAttributes: ALL_ATTRIBUTES },
        alternativeAttributeSets: Object.fromEntries(
          Object.entries(moreauHeritages).map(([id, { attribute }]) => [
            id,
            { [attribute]: 1 },
          ]),
        ),
        features: [
          "moreau-heritage",
          ...new Set(
            Object.values(moreauHeritages).flatMap(({ features }) => features),
          ),
        ],
        conditionalFeatures: Object.fromEntries(
          Object.entries(moreauHeritages).map(([id, { features }]) => [
            id,
            features,
          ]),
        ),
        choices: { lineage: Object.keys(moreauHeritages) },
        traits: Object.fromEntries(
          Object.entries(moreauHeritages)
            .filter(([, { skills }]) => skills)
            .map(([id, { skills }]) => [id, { skillBonuses: skills }]),
        ),
        devotees: "any",
      }),
      race("nagah", "Nagah", 333, {
        attributeModifiers: {},
        alternativeAttributeSets: {
          male: { strength: 1, dexterity: 1, constitution: 1 },
          female: { intelligence: 1, wisdom: 1, charisma: 1 },
        },
        features: [
          "nagah-tail",
          "nagah-feigned-innocence",
          "nagah-sszzaas-gifts",
          "nagah-ophidian-weakness",
        ],
        choices: { attributeSet: ["male", "female"] },
        traits: {
          naturalWeapon: naturalWeapon("tail", "1d6", "impact"),
          twilightVision: true,
          defenseBonus: 1,
          skillBonuses: { deception: 2 },
          resistances: { poison: 5 },
        },
        devotees: [
          "allihanna",
          "hyninn",
          "kallyadranoch",
          "megalokk",
          "sszzaas",
          "tenebra",
          "wynna",
        ],
      }),
      race("nezumi", "Nezumi", 162, {
        attributeModifiers: { constitution: 2, dexterity: 1, intelligence: -1 },
        features: [
          "nezumi-powerful-grip",
          "nezumi-small-not-half",
          "nezumi-gnawer",
          "nezumi-murid-senses",
        ],
        traits: {
          size: "small",
          movement: 9,
          scent: true,
          twilightVision: true,
          naturalWeapon: naturalWeapon("bite", "1d6", "cutting"),
          skillBonuses: { intimidation: 2 },
        },
        devotees: ["arsenal", "megalokk", "tenebra"],
      }),
      race("ogre", "Ogro", 40, {
        attributeModifiers: {
          strength: 3,
          constitution: 2,
          intelligence: -1,
          charisma: -1,
        },
        features: [
          "ogre-bigger-size",
          "ogre-bigger-punch",
          "ogre-layer-of-naivety",
        ],
        traits: {
          size: "large",
          creatureType: "humanoid",
          twilightVision: true,
          skillBonuses: { insight: -5, will: -5 },
        },
        devotees: ["allihanna", "arsenal", "megalokk", "tenebra"],
      }),
      race("orc", "Orc", 33, {
        attributeModifiers: { strength: 2, constitution: 1, intelligence: -1 },
        features: ["orc-ferocious", "orc-cave-dweller", "orc-brutal-vigor"],
        traits: {
          darkvision: true,
          lightSensitivity: true,
          skillBonuses: { fortitude: 2 },
          addAttributeToHitPoints: "strength",
        },
        devotees: ["allihanna", "arsenal", "megalokk", "nimb", "tenebra"],
      }),
      race("pteros", "Pteros", 267, {
        attributeModifiers: { wisdom: 2, dexterity: 1, intelligence: -1 },
        features: [
          "pteros-natural-bond",
          "pteros-rudimentary-hands",
          "pteros-raptor-feet",
          "pteros-lord-of-the-skies",
          "pteros-raptor-senses",
        ],
        traits: {
          movement: 9,
          flight: FLIGHT,
          twilightVision: true,
          skillBonuses: { perception: 2, survival: 2 },
        },
        devotees: ["allihanna", "lena", "marah", "wynna"],
      }),
      race("soterrado", "Soterrado", 354, {
        attributeModifiers: osteon.attributeModifiers,
        flexibleBonuses: osteon.flexibleBonuses,
        features: [
          "soterrado-frigid-embrace",
          "soterrado-ice-casket",
          ...osteon.features.filter(
            (feature) => !["bone-armor", "posthumous-memory"].includes(feature),
          ),
        ],
        traits: {
          ...osteon.traits,
          damageReduction: { cutting: 5, piercing: 5, cold: 10 },
          extraFireDamagePerDie: 1,
        },
        devoteesLikeRace: "osteon",
      }),
      race("tabrachi", "Tabrachi", 37, {
        attributeModifiers: { constitution: 2, strength: 1, charisma: -1 },
        features: [
          "tabrachi-batrachian",
          "tabrachi-tonguelash",
          "tabrachi-leaper",
        ],
        traits: {
          twilightVision: true,
          swimmingMovement: 9,
          naturalWeapon: naturalWeapon("tongue", "1d4", "impact"),
        },
        devotees: ["allihanna", "megalokk", "nimb", "sszzaas", "tenebra"],
      }),
      race("tengu", "Tengu", 164, {
        attributeModifiers: { dexterity: 2, intelligence: 1 },
        features: [
          "tengu-distracting-wings",
          "tengu-sky-walker",
          "tengu-corvine-spirit",
        ],
        traits: {
          movement: 9,
          flight: FLIGHT,
          creatureType: "spirit",
          darkvision: true,
          skillBonuses: { perception: 2 },
        },
        devotees: [
          "arsenal",
          "khalmyr",
          "linwu",
          "tannaToh",
          "valkaria",
          "wynna",
        ],
      }),
      race("dwarf-trog", "Trog Anão", 39, {
        attributeModifiers: {
          constitution: 2,
          strength: 1,
          dexterity: -1,
          intelligence: -1,
        },
        features: [
          "foul-odor",
          "bite",
          "cold-blooded",
          "dwarf-trog-almost-dwarf",
        ],
        traits: {
          foulOdor: {
            ...trog.traits!.foulOdor!,
            excludedRaces: ["trog", "dwarf-trog"],
          },
          naturalWeapon: trog.traits!.naturalWeapon,
          creatureType: "monster",
          darkvision: true,
          extraColdDamagePerDie: 1,
          movement: 6,
          ignoresArmorAndLoadMovementPenalty: true,
          hitPoints: { initial: 0, perLevel: 1 },
        },
        devoteesLikeRace: "trog",
      }),
      race("velocis", "Velocis", 268, {
        attributeModifiers: { dexterity: 2, wisdom: 1, intelligence: -1 },
        features: [
          "velocis-through-thorns",
          "velocis-wild-senses",
          "velocis-plains-sprinter",
        ],
        traits: {
          movement: 12,
          scent: true,
          twilightVision: true,
          dexterityForAthletics: true,
          skillBonuses: { survival: 2 },
          damageReduction: { cutting: 2, piercing: 2 },
        },
        devotees: ["allihanna", "lena", "marah"],
      }),
      race("voracis", "Voracis", 270, {
        attributeModifiers: { dexterity: 2, constitution: 1, intelligence: -1 },
        features: [
          "voracis-claws",
          "voracis-jungle-queen",
          "voracis-wild-senses",
        ],
        traits: {
          scent: true,
          twilightVision: true,
          climbMovementEqualsLandMovement: true,
          skillBonuses: { athletics: 2, survival: 2 },
        },
        devotees: ["allihanna", "arsenal", "megalokk"],
      }),
      race("yidishan", "Yidishan", 300, {
        attributeModifiers: { charisma: -2 },
        flexibleBonuses: { count: 3, allowedAttributes: NO_CHARISMA },
        features: [
          "yidishan-mechanical-hybrid",
          "yidishan-organic-nature",
          "yidishan-metal-parts",
        ],
        traits: {
          creatureType: "construct",
          darkvision: true,
          defenseBonus: 2,
          armorPenalty: -2,
          immunities: ["fatigue", "metabolic-effects", "poison"],
          doesNotNeed: ["breathing", "food", "sleep"],
          bonusTrainedSkillCount: 1,
        },
        devotees: ["arsenal", "megalokk", "nimb"],
      }),
    ]),
  );
}

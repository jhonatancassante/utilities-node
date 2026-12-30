import type { LevelFeatures } from "./classes.ts";
import { classFeatureDescriptions } from "./class-feature-descriptions.ts";
import {
  classVariantDefinitions,
  DEFAULT_VARIANT_POWER_LEVELS,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-variants.ts";

const classPowerLevels = Object.freeze(
  Array.from({ length: 19 }, (_, index) => index + 2),
);

const baseProgressions: Record<string, ClassProgression> = {
  arcanist: {
    classPowerLevels,
    featuresByLevel: {
      1: ["arcanist-path", "spellcasting", "spells-circle-1"],
      5: ["spells-circle-2"],
      9: ["spells-circle-3"],
      13: ["spells-circle-4"],
      17: ["spells-circle-5"],
      20: ["arcane-high-magic"],
    },
  },
  barbarian: {
    classPowerLevels,
    featuresByLevel: {
      1: ["rage-2"],
      3: ["wild-instinct-1"],
      5: ["damage-reduction-2"],
      6: ["rage-3"],
      8: ["damage-reduction-4"],
      9: ["wild-instinct-2"],
      11: ["rage-4", "damage-reduction-6"],
      14: ["damage-reduction-8"],
      15: ["wild-instinct-3"],
      16: ["rage-5"],
      17: ["damage-reduction-10"],
      20: ["titanic-rage"],
    },
  },
  bard: {
    classPowerLevels,
    featuresByLevel: {
      1: ["inspiration-1", "spellcasting", "spells-circle-1"],
      2: ["eclectic"],
      5: ["inspiration-2"],
      6: ["spells-circle-2"],
      9: ["inspiration-3"],
      10: ["spells-circle-3"],
      13: ["inspiration-4"],
      14: ["spells-circle-4"],
      17: ["inspiration-5"],
      20: ["complete-artist"],
    },
  },
  buccaneer: {
    classPowerLevels,
    featuresByLevel: {
      1: ["audacity", "insolence"],
      2: ["evasion"],
      3: ["cunning-dodge-1"],
      5: ["panache"],
      7: ["cunning-dodge-2"],
      10: ["improved-evasion"],
      11: ["cunning-dodge-3"],
      15: ["cunning-dodge-4"],
      19: ["cunning-dodge-5"],
      20: ["nimb-luck"],
    },
  },
  hunter: {
    classPowerLevels,
    featuresByLevel: {
      1: ["prey-mark-1d4", "tracker"],
      3: ["explorer"],
      5: ["explorer-path", "prey-mark-1d8"],
      7: ["explorer"],
      9: ["prey-mark-1d12"],
      11: ["explorer"],
      13: ["prey-mark-2d8"],
      15: ["explorer"],
      17: ["prey-mark-2d10"],
      19: ["explorer"],
      20: ["master-hunter"],
    },
  },
  knight: {
    classPowerLevels,
    featuresByLevel: {
      1: ["bulwark-2", "code-of-honor"],
      2: ["duel-2"],
      5: ["knight-path", "bulwark-4"],
      7: ["bulwark-adjacent-allies", "duel-3"],
      9: ["bulwark-6"],
      11: ["resolute"],
      12: ["duel-4"],
      13: ["bulwark-8"],
      15: ["bulwark-close-allies"],
      17: ["bulwark-10", "duel-5"],
      20: ["final-bravery"],
    },
  },
  cleric: {
    classPowerLevels,
    featuresByLevel: {
      1: ["faithful-devotee", "spellcasting", "spells-circle-1"],
      5: ["spells-circle-2"],
      9: ["spells-circle-3"],
      13: ["spells-circle-4"],
      17: ["spells-circle-5"],
      20: ["divine-hand"],
    },
  },
  friar: {
    classPowerLevels,
    featuresByLevel: {
      1: ["faithful-devotee", "erudition", "spellcasting", "spells-circle-1"],
      2: ["versicle"],
      5: ["faith-gift", "spells-circle-2"],
      9: ["spells-circle-3"],
      13: ["spells-circle-4"],
      17: ["spells-circle-5"],
      20: ["hallowed-ground"],
    },
  },
  trainer: {
    classPowerLevels,
    featuresByLevel: {
      1: ["trainer-direct", "best-friend-2"],
      2: ["tame-creature-2d8"],
      4: ["best-friend-3"],
      5: ["tame-creature-scene", "specialized-training"],
      6: ["tame-creature-4d8", "combat-synchrony"],
      7: ["best-friend-4"],
      8: ["tame-creature-day"],
      10: ["tame-creature-6d8", "best-friend-5"],
      13: ["best-friend-6"],
      14: ["tame-creature-8d8"],
      16: ["best-friend-7"],
      18: ["tame-creature-10d8"],
      19: ["best-friend-8"],
      20: ["perfect-synchrony"],
    },
  },
  druid: {
    classPowerLevels,
    featuresByLevel: {
      1: [
        "faithful-devotee",
        "wild-empathy",
        "spellcasting",
        "spells-circle-1",
      ],
      2: ["wilderness-path"],
      6: ["spells-circle-2"],
      10: ["spells-circle-3"],
      14: ["spells-circle-4"],
      20: ["force-of-nature"],
    },
  },
  warrior: {
    classPowerLevels,
    featuresByLevel: {
      1: ["special-attack-4"],
      3: ["tough"],
      5: ["special-attack-8"],
      6: ["extra-attack"],
      9: ["special-attack-12"],
      13: ["special-attack-16"],
      17: ["special-attack-20"],
      20: ["champion"],
    },
  },
  inventor: {
    classPowerLevels,
    featuresByLevel: {
      1: ["ingenuity", "prototype"],
      2: ["craft-superior-item-1"],
      3: ["merchant"],
      5: ["craft-superior-item-2"],
      7: ["find-weakness"],
      8: ["craft-superior-item-3"],
      9: ["craft-magic-item-lesser"],
      10: ["dragons-eye"],
      11: ["craft-superior-item-4"],
      13: ["craft-magic-item-medium"],
      17: ["craft-magic-item-greater"],
      20: ["masterpiece"],
    },
  },
  rogue: {
    classPowerLevels,
    featuresByLevel: {
      1: ["sneak-attack-1d6", "expertise"],
      2: ["evasion"],
      3: ["sneak-attack-2d6"],
      4: ["uncanny-dodge"],
      5: ["sneak-attack-3d6"],
      7: ["sneak-attack-4d6"],
      8: ["eyes-in-the-back"],
      9: ["sneak-attack-5d6"],
      10: ["improved-evasion"],
      11: ["sneak-attack-6d6"],
      13: ["sneak-attack-7d6"],
      15: ["sneak-attack-8d6"],
      17: ["sneak-attack-9d6"],
      19: ["sneak-attack-10d6"],
      20: ["right-person-for-the-job"],
    },
  },
  fighter: {
    classPowerLevels,
    featuresByLevel: {
      1: ["brawl-1d6", "lightning-blow"],
      3: ["thick-skin-constitution"],
      5: ["brawl-1d8", "cruel-blow"],
      7: ["thick-skin-constitution-1"],
      9: ["brawl-1d10", "violent-blow"],
      11: ["thick-skin-constitution-2"],
      13: ["brawl-2d6"],
      15: ["thick-skin-constitution-3"],
      17: ["brawl-2d8"],
      19: ["thick-skin-constitution-4"],
      20: ["king-of-the-street-2d10"],
    },
  },
  noble: {
    classPowerLevels,
    featuresByLevel: {
      1: ["self-confidence", "spoils", "pride"],
      2: ["sharp-words-2d6"],
      3: ["wealth"],
      4: ["shout-orders"],
      5: ["aristocratic-presence"],
      6: ["sharp-words-4d6"],
      10: ["sharp-words-6d6"],
      14: ["sharp-words-8d6"],
      18: ["sharp-words-10d6"],
      20: ["royalty"],
    },
  },
  paladin: {
    classPowerLevels,
    featuresByLevel: {
      1: ["blessed", "hero-code", "divine-strike-1d8"],
      2: ["lay-on-hands-1d8-1"],
      3: ["holy-aura"],
      5: ["justice-blessing", "divine-strike-2d8"],
      6: ["lay-on-hands-2d8-2"],
      9: ["divine-strike-3d8"],
      10: ["lay-on-hands-3d8-3"],
      13: ["divine-strike-4d8"],
      14: ["lay-on-hands-4d8-4"],
      17: ["divine-strike-5d8"],
      18: ["lay-on-hands-5d8-5"],
      20: ["holy-avenger"],
    },
  },
};

export type ClassProgression = {
  classPowerLevels: readonly number[];
  featuresByLevel: LevelFeatures;
  canCastInLightArmorWithoutCheck?: boolean;
};

export const classProgressions: Readonly<Record<string, ClassProgression>> =
  Object.freeze({
    ...baseProgressions,
    ...Object.fromEntries(
      classVariantDefinitions.map((definition) => [
        definition.id,
        {
          classPowerLevels:
            definition.classPowerLevels || DEFAULT_VARIANT_POWER_LEVELS,
          featuresByLevel: definition.featuresByLevel,
          canCastInLightArmorWithoutCheck:
            baseProgressions[definition.baseClassId]
              ?.canCastInLightArmorWithoutCheck,
        },
      ]),
    ),
  });

export function getClassLevelFeatures(classId: string, level: number) {
  const progression = classProgressions[classId];

  if (!progression) {
    throw new Error(`Progressão de classe não encontrada: ${classId}.`);
  }

  if (!Number.isInteger(level) || level < 1 || level > 20) {
    throw new Error("O nível de classe deve estar entre 1 e 20.");
  }

  const features = progression.featuresByLevel[level] || [];
  const featureDetails = features.map((featureId) => {
    const definition =
      classFeatureDescriptions[`${classId}:${featureId}`] ??
      classFeatureDescriptions[
        `${classVariantDefinitions.find(({ id }) => id === classId)?.baseClassId}:${featureId}`
      ] ??
      classFeatureDescriptions[featureId];

    if (!definition) {
      throw new Error(
        `Descrição da habilidade de classe ausente: ${classId}/${featureId}`,
      );
    }

    return { id: featureId, ...definition };
  });

  return {
    features,
    featureDetails,
    classPowerChoice: progression.classPowerLevels.includes(level),
  };
}

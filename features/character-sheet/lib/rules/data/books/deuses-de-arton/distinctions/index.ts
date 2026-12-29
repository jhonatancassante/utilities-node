import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { Power } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";
import {
  SOURCE_GODS_OF_ARTON,
  type SourceId,
} from "@/features/character-sheet/lib/rules/data/sources.ts";
import { heroesDistinctions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/distinctions/index.ts";
import { armoryMaster } from "./armory-master.ts";
import { dancerOfMarah } from "./dancer-of-marah.ts";
import { detectiveOfTannaToh } from "./detective-of-tanna-toh.ts";
import { exegeteOfAkzath } from "./exegete-of-akzath.ts";
import { henshinHero } from "./henshin-hero.ts";
import { hermeticTheurgist } from "./hermetic-theurgist.ts";
import { highPriest } from "./high-priest.ts";
import { improviserOfLena } from "./improviser-of-lena.ts";
import { inquisitorOfWynna } from "./inquisitor-of-wynna.ts";
import { jesterOfHyninn } from "./jester-of-hyninn.ts";
import { knightOfKhalmyr } from "./knight-of-khalmyr.ts";
import { knightOfLight } from "./knight-of-light.ts";
import { liturgicalForger } from "./liturgical-forger.ts";
import { luckyOfNimb } from "./lucky-of-nimb.ts";
import { monstrousCollector } from "./monstrous-collector.ts";
import { numeromancer } from "./numeromancer.ts";
import { peacemaker } from "./peacemaker.ts";
import { preacher } from "./preacher.ts";
import { realityGuardian } from "./reality-guardian.ts";
import { shadowOfTenebra } from "./shadow-of-tenebra.ts";
import { thaumaturgist } from "./thaumaturgist.ts";
import { tibarite } from "./tibarite.ts";
import { tyrantOfTheThird } from "./tyrant-of-the-third.ts";

// Distinções de Deuses de Arton (cap. 2, pp. 66–141). Só personagens de patamar
// veterano em diante (nível 5+) podem escolher seus poderes.
export const DISTINCTION_MINIMUM_LEVEL = 5;

export type DistinctionEffects = {
  skillBonuses?: SkillBonuses;
  // Atributo somado à perícia.
  skillAttributeBonuses?: Record<string, AttributeId>;
  // Por poder que o personagem tem da distinção.
  perDistinctionPower?: { hitPoints?: number; mana?: number };
};

// Poder repetível que pede uma escolha diferente a cada vez.
export type DistinctionOptionRule = {
  kind: string;
  key: string;
  label: string;
  maximum: number;
  choices: [id: string, name: string][];
};

type DistinctionPowerRow = [
  id: string,
  name: string,
  requirements: Requirement,
  description: string,
  extras?: {
    repeatable?: boolean;
    optionRule?: DistinctionOptionRule;
    effects?: DistinctionEffects;
    grantedSpells?: string[];
  },
];

// Distinção como o arquivo dela a escreve: a fonte padrão é Deuses de Arton.
export type DistinctionSource = {
  id: string;
  name: string;
  source?: SourceId;
  sourcePage: number;
  summary: string;
  admission: string;
  mark: {
    id: string;
    name: string;
    description: string;
    effects?: DistinctionEffects;
  };
  powers: DistinctionPowerRow[];
};

export type Distinction = DistinctionSource & {
  source: SourceId;
  mark: { effects: DistinctionEffects };
};

export type DistinctionPower = Power & {
  sourcePage: number;
  distinctionId: string;
  requirements: Requirement;
  repeatable: boolean;
  optionRule: DistinctionOptionRule | null;
  effects: DistinctionEffects;
  grantedSpells: string[];
};

const sources: DistinctionSource[] = [
  armoryMaster,
  dancerOfMarah,
  detectiveOfTannaToh,
  exegeteOfAkzath,
  henshinHero,
  hermeticTheurgist,
  highPriest,
  improviserOfLena,
  inquisitorOfWynna,
  jesterOfHyninn,
  knightOfKhalmyr,
  knightOfLight,
  liturgicalForger,
  luckyOfNimb,
  monstrousCollector,
  numeromancer,
  peacemaker,
  preacher,
  realityGuardian,
  shadowOfTenebra,
  thaumaturgist,
  tibarite,
  tyrantOfTheThird,
  ...heroesDistinctions,
];

export const distinctionList: readonly Distinction[] = Object.freeze(
  sources
    .map((distinction) => ({
      ...distinction,
      source: distinction.source || SOURCE_GODS_OF_ARTON,
      mark: { ...distinction.mark, effects: distinction.mark.effects || {} },
    }))
    .sort(
      (a, b) =>
        Number(a.source !== SOURCE_GODS_OF_ARTON) -
          Number(b.source !== SOURCE_GODS_OF_ARTON) ||
        a.sourcePage - b.sourcePage,
    ),
);

export const distinctions: Readonly<Record<string, Distinction>> =
  Object.freeze(
    Object.fromEntries(distinctionList.map((item) => [item.id, item])),
  );

function withDistinctionGate(
  distinctionId: string,
  requirements: Requirement,
): Requirement {
  return {
    all: [
      { distinction: distinctionId },
      { minLevel: DISTINCTION_MINIMUM_LEVEL },
      ...(requirements && Object.keys(requirements).length
        ? [requirements]
        : []),
    ],
  };
}

export const distinctionPowers: Readonly<Record<string, DistinctionPower>> =
  Object.freeze(
    Object.fromEntries(
      distinctionList.flatMap((distinction) =>
        distinction.powers.map(
          ([id, name, requirements, description, extras = {}]) => [
            id,
            {
              id,
              name,
              source: distinction.source,
              sourcePage: distinction.sourcePage,
              category: "distinction",
              distinctionId: distinction.id,
              requirements: withDistinctionGate(distinction.id, requirements),
              repeatable: Boolean(extras.repeatable),
              optionRule: extras.optionRule || null,
              effects: extras.effects || {},
              grantedSpells: extras.grantedSpells || [],
              description,
            },
          ],
        ),
      ),
    ),
  );

import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { heroesDistinctions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/distinctions/index.js";
import { armoryMaster } from "./armory-master.js";
import { dancerOfMarah } from "./dancer-of-marah.js";
import { detectiveOfTannaToh } from "./detective-of-tanna-toh.js";
import { exegeteOfAkzath } from "./exegete-of-akzath.js";
import { henshinHero } from "./henshin-hero.js";
import { hermeticTheurgist } from "./hermetic-theurgist.js";
import { highPriest } from "./high-priest.js";
import { improviserOfLena } from "./improviser-of-lena.js";
import { inquisitorOfWynna } from "./inquisitor-of-wynna.js";
import { jesterOfHyninn } from "./jester-of-hyninn.js";
import { knightOfKhalmyr } from "./knight-of-khalmyr.js";
import { knightOfLight } from "./knight-of-light.js";
import { liturgicalForger } from "./liturgical-forger.js";
import { luckyOfNimb } from "./lucky-of-nimb.js";
import { monstrousCollector } from "./monstrous-collector.js";
import { numeromancer } from "./numeromancer.js";
import { peacemaker } from "./peacemaker.js";
import { preacher } from "./preacher.js";
import { realityGuardian } from "./reality-guardian.js";
import { shadowOfTenebra } from "./shadow-of-tenebra.js";
import { thaumaturgist } from "./thaumaturgist.js";
import { tibarite } from "./tibarite.js";
import { tyrantOfTheThird } from "./tyrant-of-the-third.js";

// Distinções de Deuses de Arton (cap. 2, pp. 66–141). Só personagens de patamar
// veterano em diante (nível 5+) podem escolher seus poderes.
export const DISTINCTION_MINIMUM_LEVEL = 5;

const sources = [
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

export const distinctionList = Object.freeze(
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

export const distinctions = Object.freeze(
  Object.fromEntries(distinctionList.map((item) => [item.id, item])),
);

function withDistinctionGate(distinctionId, requirements) {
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

export const distinctionPowers = Object.freeze(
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

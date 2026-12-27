import { specialOrigins } from "@/features/character-sheet/lib/rules/data/special-origins.js";
import {
  races,
  resolveRaceVariant,
} from "@/features/character-sheet/lib/rules/data/races.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import {
  OUTSIDER_MODES,
  OUTSIDER_NATURES,
  getClassFeatureName,
} from "./origin-effects.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { getSuraggelHeritage } from "./suraggel-heritage.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { distinctionPowers } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.js";
import { ELEMENTAL_AFFINITIES } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/race-powers.js";

// Magias que a raça ou a origem concedem. Não entram no limite de magias
// conhecidas da classe: a ficha as lista à parte, com o atributo-chave e a CD
// quando o texto define o atributo.

const originsById = Object.fromEntries(
  specialOrigins.map((origin) => [origin.id, origin]),
);

const findSpell = (spellId) => spells.find(({ id }) => id === spellId) || null;

// Magia de 1º círculo registrada pela origem a partir da escolha do jogador.
function chosenSpell(origin, selections) {
  const noteFor = (...notes) => notes.filter(Boolean);

  switch (origin.choice) {
    case "arcaneSpell":
      return {
        spellId: selections.spellId,
        attribute: "intelligence",
        notes: noteFor("Magia arcana de 1º círculo."),
      };

    case "outsider": {
      const technology = selections.mode === "technology";

      return {
        spellId: selections.spellId,
        attribute: selections.attribute,
        notes: noteFor(
          OUTSIDER_MODES.find(({ id }) => id === selections.mode)?.name,
          OUTSIDER_NATURES.find(({ id }) => id === selections.nature)?.name,
          technology
            ? "Item Minúsculo (1 espaço, RD 10) que deve ser empunhado; o limite de PM da magia aumenta em +2."
            : "",
        ),
      };
    }

    case "tattoo":
      return selections.tattoo === "spell"
        ? {
            spellId: selections.spellId,
            attribute: "wisdom",
            notes: noteFor("Tatuagem mística: precisa estar visível."),
          }
        : null;

    case "classFeature":
      return String(selections.featureId || "").endsWith("spellcasting")
        ? {
            spellId: selections.spellId,
            attribute: null,
            notes: noteFor(
              `Cópia de ${getClassFeatureName(selections.featureClassId, selections.featureId)} de ${classes[selections.featureClassId]?.name || "outra classe"}: uma única magia e +1 PM, sem somar o atributo-chave da habilidade ao total de PM.`,
            ),
          }
        : null;

    default:
      return null;
  }
}

/**
 * Lista as magias concedidas pela raça e pela origem.
 *
 * @returns {{spellId: string, name: string, circle: number,
 * attribute: string|null, source: "race"|"origin", sourceName: string,
 * notes: string[]}[]}
 */
export function getGrantedSpells({
  raceId,
  raceChoices = {},
  originId,
  originSelections = {},
  deityPowerIds = [],
  racePowerChoices = [],
  classLevels = {},
  distinctionPowerIds = [],
} = {}) {
  const granted = [];
  const add = (entry, source, sourceName) => {
    const spell = findSpell(entry.spellId);

    if (spell) {
      granted.push({
        spellId: spell.id,
        name: spell.name,
        circle: spell.circle,
        description: spell.description || "",
        attribute: entry.attribute || null,
        source,
        sourceName,
        notes: (entry.notes || []).filter(Boolean),
      });
    }
  };

  const race = races[raceId] ? resolveRaceVariant(raceId, raceChoices) : null;
  const lineageTraits = race?.traits?.[raceChoices.lineage];
  const heritage = getSuraggelHeritage(raceId, raceChoices);
  const lineageSpell = lineageTraits?.grantedSpell;
  const raceSpells = [
    ...(race?.traits?.grantedSpells || []),
    ...(lineageTraits?.grantedSpells || []),
    // Luz (aggelus) e Escuridão (sulfure): a herança planar os substitui.
    ...(lineageSpell && !heritage ? [lineageSpell] : []),
  ];

  for (const { id, attribute } of raceSpells) {
    add({ spellId: id, attribute }, "race", race.name);
  }

  const heritageOptions = raceChoices.heritageOptions || {};

  if (heritage?.id === "magika" && heritageOptions.spellId) {
    add(
      {
        spellId: heritageOptions.spellId,
        attribute: heritageOptions.attribute,
        notes: [
          "Magia arcana de 1º círculo (Herança de Magika); se aprender essa magia novamente, o custo dela diminui em 1 PM.",
        ],
      },
      "race",
      heritage.name,
    );
  }

  // Presentes do duende que permitem lançar magias (Heróis de Arton, p. 9).
  for (const { id, options } of racePowerChoices) {
    const power = racePowers[id];
    const affinity = ELEMENTAL_AFFINITIES[options?.element];
    const spellIds =
      id === "elemental-affinity" && affinity
        ? affinity.spells
        : power?.grantedSpells || [];

    for (const spellId of spellIds) {
      add(
        {
          spellId,
          attribute: "charisma",
          notes: ["Se aprender esta magia de novo, o custo diminui em –1 PM."],
        },
        "power",
        power.name,
      );
    }
  }

  // Magias simuladas das classes variantes de Heróis de Arton.
  for (const [classId, level] of Object.entries(classLevels)) {
    const characterClass = classes[classId];

    for (const entry of characterClass?.grantedSpells || []) {
      if (level >= (entry.minLevel || 1)) {
        add({ ...entry, notes: [entry.note] }, "class", characterClass.name);
      }
    }
  }

  // Poderes de distinção que ensinam magias (ex.: Criar Armadilha Mágica).
  for (const powerId of new Set(distinctionPowerIds)) {
    const power = distinctionPowers[powerId];

    for (const spellId of power?.grantedSpells || []) {
      add(
        {
          spellId,
          attribute: null,
          notes: ["Se aprender esta magia de novo, o custo diminui em –1 PM."],
        },
        "power",
        power.name,
      );
    }
  }

  const origin = originsById[originId];

  if (origin) {
    for (const spellId of origin.grantedSpells || []) {
      add(
        {
          spellId,
          attribute: null,
          notes:
            spellId === "visao-mistica"
              ? ["Se aprender esta magia de novo, o custo diminui em –1 PM."]
              : [
                  "Efeito de cálculo matemático: não conta como magia (exceto para acúmulo) e não é mágico.",
                ],
        },
        "origin",
        origin.name,
      );
    }

    const chosen = chosenSpell(origin, originSelections);

    if (chosen) {
      add(chosen, "origin", origin.name);
    }
  }

  for (const powerId of deityPowerIds) {
    const power = grantedPowers[powerId];

    for (const spellId of power?.grantedSpells || []) {
      add(
        {
          spellId,
          attribute: power.spellAttribute || "wisdom",
          notes: ["Se aprender esta magia de novo, o custo diminui em –1 PM."],
        },
        "power",
        power.name,
      );
    }
  }

  return granted;
}

// CD das magias concedidas: 10 + metade do nível + atributo-chave.
export function getGrantedSpellDifficulty(attribute, attributes, level) {
  return attribute
    ? 10 + Math.floor((level || 1) / 2) + (attributes?.[attribute] || 0)
    : null;
}

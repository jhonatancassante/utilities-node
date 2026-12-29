import {
  specialOrigins,
  type SpecialOrigin,
} from "@/features/character-sheet/lib/rules/data/special-origins.ts";
import {
  races,
  resolveRaceVariant,
  type LineageId,
  type RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import {
  OUTSIDER_MODES,
  OUTSIDER_NATURES,
  getClassFeatureName,
} from "./origin-effects.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { getSuraggelHeritage } from "./suraggel-heritage.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { distinctionPowers } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import { ELEMENTAL_AFFINITIES } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/race-powers.ts";
import type {
  AttributeId,
  AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { GrantedSpell as RaceGrantedSpell } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import type { OriginSelections } from "./creation-draft.ts";
import type { ClassLevels, OwnedPower } from "./progression.ts";

// Magias que a raça ou a origem concedem. Não entram no limite de magias
// conhecidas da classe: a ficha as lista à parte, com o atributo-chave e a CD
// quando o texto define o atributo.

const originsById: Record<string, SpecialOrigin> = Object.fromEntries(
  specialOrigins.map((origin) => [origin.id, origin]),
);

const findSpell = (spellId: string | undefined) =>
  spells.find(({ id }) => id === spellId) || null;

type SpellSource = {
  spellId: string | undefined;
  attribute?: string | null;
  notes?: string[];
};

// Magia concedida, como a ficha mostra.
export type GrantedSpellEntry = {
  spellId: string;
  name: string;
  circle: number;
  description: string;
  attribute: AttributeId | null;
  source: "race" | "origin" | "power" | "class";
  sourceName: string;
  notes: string[];
};

// Magia de 1º círculo registrada pela origem a partir da escolha do jogador.
function chosenSpell(
  origin: SpecialOrigin,
  selections: OriginSelections,
): SpellSource | null {
  const noteFor = (...notes: (string | undefined)[]) =>
    notes.filter(Boolean) as string[];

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
              `Cópia de ${getClassFeatureName(selections.featureClassId!, selections.featureId!)} de ${classes[selections.featureClassId as string]?.name || "outra classe"}: uma única magia e +1 PM, sem somar o atributo-chave da habilidade ao total de PM.`,
            ),
          }
        : null;

    default:
      return null;
  }
}

// Só o suraggel tem magia da linhagem.
type LineageSpells = {
  grantedSpell?: RaceGrantedSpell;
  grantedSpells?: RaceGrantedSpell[];
};

type GrantedSpellsInput = {
  raceId?: string | null;
  raceChoices?: RaceSelections;
  originId?: string | null;
  originSelections?: OriginSelections;
  deityPowerIds?: string[];
  racePowerChoices?: readonly OwnedPower[];
  classLevels?: ClassLevels;
  distinctionPowerIds?: string[];
};

// Lista as magias concedidas pela raça e pela origem.
export function getGrantedSpells({
  raceId,
  raceChoices = {},
  originId,
  originSelections = {},
  deityPowerIds = [],
  racePowerChoices = [],
  classLevels = {},
  distinctionPowerIds = [],
}: GrantedSpellsInput = {}) {
  const granted: GrantedSpellEntry[] = [];
  const add = (
    entry: SpellSource,
    source: GrantedSpellEntry["source"],
    sourceName: string,
  ) => {
    const spell = findSpell(entry.spellId);

    if (spell) {
      granted.push({
        spellId: spell.id,
        name: spell.name,
        circle: spell.circle,
        description: spell.description || "",
        attribute: (entry.attribute as AttributeId | null | undefined) || null,
        source,
        sourceName,
        notes: (entry.notes || []).filter(Boolean),
      });
    }
  };

  const race = races[raceId as string]
    ? resolveRaceVariant(raceId as string, raceChoices)
    : null;
  const lineageTraits = race?.traits?.[raceChoices.lineage as LineageId] as
    LineageSpells | undefined;
  const heritage = getSuraggelHeritage(raceId, raceChoices);
  const lineageSpell = lineageTraits?.grantedSpell;
  const raceSpells = [
    ...(race?.traits?.grantedSpells || []),
    ...(lineageTraits?.grantedSpells || []),
    // Luz (aggelus) e Escuridão (sulfure): a herança planar os substitui.
    ...(lineageSpell && !heritage ? [lineageSpell] : []),
  ];

  for (const { id, attribute } of raceSpells) {
    add({ spellId: id, attribute }, "race", race!.name);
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
    const affinity = ELEMENTAL_AFFINITIES[options?.element as string];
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
        power!.name,
      );
    }
  }

  // Magias simuladas das classes variantes de Heróis de Arton.
  for (const [classId, level] of Object.entries(classLevels)) {
    const characterClass = classes[classId];

    for (const entry of characterClass?.grantedSpells || []) {
      if (level >= (entry.minLevel || 1)) {
        add({ ...entry, notes: [entry.note] }, "class", characterClass!.name);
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
        power!.name,
      );
    }
  }

  const origin = originsById[originId as string];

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
          attribute: power!.spellAttribute || "wisdom",
          notes: ["Se aprender esta magia de novo, o custo diminui em –1 PM."],
        },
        "power",
        power!.name,
      );
    }
  }

  return granted;
}

// CD das magias concedidas: 10 + metade do nível + atributo-chave.
export function getGrantedSpellDifficulty(
  attribute: AttributeId | null | undefined,
  attributes: AttributeModifiers | undefined,
  level?: number,
) {
  return attribute
    ? 10 + Math.floor((level || 1) / 2) + (attributes?.[attribute] || 0)
    : null;
}

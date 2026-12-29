import { godsOfArtonSpells } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/spells.ts";
import { heroesOfArtonSpells } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/spells.ts";
import { threatsOfArtonSpells } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/spells.ts";
import {
  SOURCE_BASE_BOOK,
  type SourceId,
} from "@/features/character-sheet/lib/rules/data/sources.ts";
import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { SpellSchool } from "@/features/character-sheet/lib/rules/constants.ts";
import { circle1Spells } from "./circle-1.ts";
import { circle2Spells } from "./circle-2.ts";
import { circle3Spells } from "./circle-3.ts";
import { circle4Spells } from "./circle-4.ts";
import { circle5Spells } from "./circle-5.ts";

export type SpellType = "arcane" | "divine";

export type Spell = {
  id: string;
  name: string;
  source: SourceId;
  sourcePage?: number;
  type: SpellType;
  circle: number;
  school: SpellSchool;
  execution: string;
  range: string;
  summary: string;
  area?: string | null;
  target?: string | null;
  effect?: string;
  duration: string;
  resistance: string | null;
  description: string;
  enhancements: SpellEnhancement[];
  specialCosts?: string;
};

export type SpellEnhancement = {
  cost: string;
  description: string;
  specialCosts?: string;
};

// Magia que uma raça, classe, origem ou poder concede.
export type GrantedSpell = {
  id: string;
  attribute: AttributeId | null;
  type?: SpellType;
};

// Texto da magia, igual nas listas arcana e divina.
export type SpellDetails = Omit<
  Spell,
  "id" | "name" | "source" | "type" | "circle" | "school" | "enhancements"
> & { enhancements?: SpellEnhancement[] };

// Arquivo de um círculo: nomes por escola e detalhes por id.
export type SpellCircle = Record<
  SpellType,
  [school: SpellSchool, names: string[]][]
> & { details: Record<string, SpellDetails> };

// Magia de suplemento: `types` diz em que listas ela entra.
export type SpellDefinition = Omit<Spell, "source" | "type"> & {
  types: SpellType[];
};

const circles: [circle: number, spells: SpellCircle][] = [
  [1, circle1Spells],
  [2, circle2Spells],
  [3, circle3Spells],
  [4, circle4Spells],
  [5, circle5Spells],
];

export function getSpellId(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Os detalhes são compartilhados por id: a mesma magia pode ser arcana e divina.
const spellDetailsById: Record<string, SpellDetails> = Object.assign(
  {},
  ...circles.map(([, circle]) => circle.details),
);

function createSpellEntries(type: SpellType): Spell[] {
  return circles.flatMap(([circle, spellsOfCircle]) =>
    spellsOfCircle[type].flatMap(([school, names]) =>
      names.map((name) => {
        const id = getSpellId(name);
        // A conferência do catálogo, logo abaixo, garante os detalhes.
        const details = spellDetailsById[id]!;

        return {
          id,
          name,
          source: SOURCE_BASE_BOOK,
          type,
          circle,
          school,
          ...details,
          enhancements: details?.enhancements ?? [],
        };
      }),
    ),
  );
}

const catalogSpellIds = new Set(
  circles.flatMap(([, circle]) =>
    [...circle.arcane, ...circle.divine].flatMap(([, names]) =>
      names.map(getSpellId),
    ),
  ),
);
const missingSpellDetailIds = [...catalogSpellIds].filter(
  (id) => !Object.hasOwn(spellDetailsById, id),
);
const orphanSpellDetailIds = Object.keys(spellDetailsById).filter(
  (id) => !catalogSpellIds.has(id),
);

if (missingSpellDetailIds.length > 0 || orphanSpellDetailIds.length > 0) {
  throw new Error(
    `Catálogo de magias inconsistente. Sem detalhes: ${missingSpellDetailIds.join(", ") || "nenhum"}. Registros órfãos: ${orphanSpellDetailIds.join(", ") || "nenhum"}.`,
  );
}

export const spells: readonly Spell[] = Object.freeze([
  ...createSpellEntries("arcane"),
  ...createSpellEntries("divine"),
  ...threatsOfArtonSpells,
  ...godsOfArtonSpells,
  ...heroesOfArtonSpells,
]);

type AvailableSpellsInput = {
  type: string;
  maximumCircle: number;
  schools?: readonly string[];
};

export function getAvailableSpells({
  type,
  maximumCircle,
  schools = [],
}: AvailableSpellsInput) {
  if (!["arcane", "divine"].includes(type)) {
    throw new Error("Tipo de magia inválido.");
  }

  if (
    !Number.isInteger(maximumCircle) ||
    maximumCircle < 1 ||
    maximumCircle > 5
  ) {
    throw new Error("O círculo máximo deve estar entre 1 e 5.");
  }

  return spells.filter(
    (spell) =>
      spell.type === type &&
      spell.circle <= maximumCircle &&
      (schools.length === 0 || schools.includes(spell.school)),
  );
}

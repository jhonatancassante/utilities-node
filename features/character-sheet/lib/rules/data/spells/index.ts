import { godsOfArtonSpells } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/spells.js";
import { heroesOfArtonSpells } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/spells.js";
import { threatsOfArtonSpells } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/spells.js";
import { SOURCE_BASE_BOOK } from "@/features/character-sheet/lib/rules/data/sources.js";
import { circle1Spells } from "./circle-1.js";
import { circle2Spells } from "./circle-2.js";
import { circle3Spells } from "./circle-3.js";
import { circle4Spells } from "./circle-4.js";
import { circle5Spells } from "./circle-5.js";

const circles = [
  [1, circle1Spells],
  [2, circle2Spells],
  [3, circle3Spells],
  [4, circle4Spells],
  [5, circle5Spells],
];

export function getSpellId(name) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Os detalhes são compartilhados por id: a mesma magia pode ser arcana e divina.
const spellDetailsById = Object.assign(
  {},
  ...circles.map(([, circle]) => circle.details),
);

function createSpellEntries(type) {
  return circles.flatMap(([circle, spellsOfCircle]) =>
    spellsOfCircle[type].flatMap(([school, names]) =>
      names.map((name) => {
        const id = getSpellId(name);
        const details = spellDetailsById[id];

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

export const spells = Object.freeze([
  ...createSpellEntries("arcane"),
  ...createSpellEntries("divine"),
  ...threatsOfArtonSpells,
  ...godsOfArtonSpells,
  ...heroesOfArtonSpells,
]);

export function getAvailableSpells({ type, maximumCircle, schools = [] }) {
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

import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";

// Poder geral de Heróis de Arton (cap. 1, pp. 78–95). `requirements` usa a
// gramática de `lib/rules/choices.js`; o que o motor não confere fica no texto
// como "Pré-requisito (conferir): …".
export const entry = (
  id,
  name,
  category,
  requirements,
  description,
  sourcePage,
  extra = {},
) => [
  id,
  {
    id,
    name,
    source: SOURCE_HEROES_OF_ARTON,
    sourcePage,
    category,
    requirements,
    repeatable: false,
    description,
    ...extra,
  },
];

export const toCatalog = (entries) => Object.fromEntries(entries);

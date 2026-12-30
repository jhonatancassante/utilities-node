import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import type { Power } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

export type PowerEntry = [id: string, power: Power];

// Poder geral de Heróis de Arton (cap. 1, pp. 78–95). `requirements` usa a
// gramática de `lib/rules/choices.ts`; o que o motor não confere fica no texto
// como "Pré-requisito (conferir): …".
export const entry = (
  id: string,
  name: string,
  category: string,
  requirements: Requirement,
  description: string,
  sourcePage: number,
  extra: Partial<Power> = {},
): PowerEntry => [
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

export const toCatalog = (entries: PowerEntry[]) => Object.fromEntries(entries);

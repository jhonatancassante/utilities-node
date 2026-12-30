import type { ClassPowerEntry } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Poder de classe de Heróis de Arton (cap. 1, pp. 54–77). `requirements` usa
// a gramática de `class-powers.ts`; pré-requisitos que o motor não confere
// ficam no texto ("Pré-requisito (conferir): …").
export const power = (
  id: string,
  name: string,
  requirements: string[],
  effectDescription: string,
  extra: Partial<ClassPowerEntry> = {},
): ClassPowerEntry => ({
  id,
  name,
  source: SOURCE_HEROES_OF_ARTON,
  requirements,
  effectDescription,
  ...extra,
});

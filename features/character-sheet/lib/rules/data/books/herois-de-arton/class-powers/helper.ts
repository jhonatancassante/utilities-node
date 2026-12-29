import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";

// Poder de classe de Heróis de Arton (cap. 1, pp. 54–77). `requirements` usa
// a gramática de `class-powers.js`; pré-requisitos que o motor não confere
// ficam no texto ("Pré-requisito (conferir): …").
export const power = (
  id,
  name,
  requirements,
  effectDescription,
  extra = {},
) => ({
  id,
  name,
  source: SOURCE_HEROES_OF_ARTON,
  requirements,
  effectDescription,
  ...extra,
});

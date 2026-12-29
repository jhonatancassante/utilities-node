import { atlasOrigins } from "@/features/character-sheet/lib/rules/data/books/atlas-de-arton/origins.js";
import { heroesOrigins } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/origins.js";

// Origens com benefício único (regionais do Atlas de Arton e especiais de
// Heróis de Arton), que seguem o mesmo fluxo de escolhas e efeitos.
export const specialOrigins = Object.freeze([
  ...atlasOrigins,
  ...heroesOrigins,
]);

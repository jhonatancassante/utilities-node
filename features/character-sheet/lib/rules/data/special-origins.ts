import type { Origin } from "./origins.ts";
import { atlasOrigins } from "@/features/character-sheet/lib/rules/data/books/atlas-de-arton/origins.ts";
import { heroesOrigins } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/origins.ts";

// Traz os itens iniciais, os efeitos e o benefício em si; os poderes são
// montados depois, em `origins.ts`.
export type SpecialOrigin = Omit<Origin, "powers"> &
  Required<Pick<Origin, "items" | "effects">>;

// Origens com benefício único (regionais do Atlas de Arton e especiais de
// Heróis de Arton), que seguem o mesmo fluxo de escolhas e efeitos.
export const specialOrigins: readonly SpecialOrigin[] = Object.freeze([
  ...atlasOrigins,
  ...heroesOrigins,
]);

import { threatsOfArtonRacePowers } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/race-powers.js";
import { heroesOfArtonRacePowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/race-powers.js";

// Poderes de raça escolhidos por opção, de todos os livros (por id).
export const racePowers = Object.freeze({
  ...threatsOfArtonRacePowers,
  ...heroesOfArtonRacePowers,
});

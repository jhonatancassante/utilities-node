import { threatsOfArtonRacePowers } from "./books/ameacas-de-arton/race-powers.js";
import { heroesOfArtonRacePowers } from "./books/herois-de-arton/race-powers.js";

// Poderes de raça escolhidos por opção, de todos os livros (por id).
export const racePowers = Object.freeze({
  ...threatsOfArtonRacePowers,
  ...heroesOfArtonRacePowers,
});

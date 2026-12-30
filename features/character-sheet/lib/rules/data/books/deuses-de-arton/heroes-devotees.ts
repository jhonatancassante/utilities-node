// Raças e classes de Heróis de Arton citadas nas listas de devotos de Deuses de
// Arton (pp. 34–35). Heróis de Arton ainda não está no criador: os ids abaixo
// ficam reservados para que as raças e a classe entrem sem retrabalho. Basta
// criar a raça (ou a classe) com o mesmo id e as divindades já a aceitam.
//
// Ids reservados: raças `duende`, `eiradaan`, `galokk`, `naidora`, `satyr`
// (sátiro); classe `trainer` (treinador).
export const heroesRaceDevotees: Readonly<Record<string, string[]>> =
  Object.freeze({
    duende: ["allihanna", "hyninn", "nimb", "wynna"],
    eiradaan: ["allihanna", "lena", "thyatis", "wynna"],
    galokk: ["allihanna", "arsenal", "megalokk"],
    naidora: ["hyninn", "kallyadranoch", "nimb"],
    satyr: ["allihanna", "hyninn", "marah", "nimb", "wynna"],
  });

export const heroesClassDevotees: Readonly<Record<string, string[]>> =
  Object.freeze({
    trainer: ["allihanna", "megalokk", "nimb", "oceano", "tenebra", "wynna"],
  });

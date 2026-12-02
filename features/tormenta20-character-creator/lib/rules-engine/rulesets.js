import { attributes } from "../data/v1.2/attributes.js";
import { classes } from "../data/v1.2/classes.js";
import { generalPowers } from "../data/v1.2/general-powers.js";
import { origins } from "../data/v1.2/origins.js";
import { races } from "../data/v1.2/races.js";
import { skills } from "../data/v1.2/skills.js";

const rulesets = Object.freeze({
  "1.2": Object.freeze({
    id: "tormenta20-jogo-do-ano",
    version: "1.2",
    source: "Tormenta20 — Edição Jogo do Ano, versão 1.2",
    attributes,
    classes,
    generalPowers,
    origins,
    races,
    skills,
  }),
});

export function getRuleset(version = "1.2") {
  const ruleset = rulesets[version];

  if (!ruleset) {
    throw new Error(`O conjunto de regras ${version} não está disponível.`);
  }

  return ruleset;
}

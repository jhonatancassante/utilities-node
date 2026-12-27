import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";

// Novas melhorias de itens superiores (p. 399 do livro).
export const threatsOfArtonItemImprovements = Object.freeze([
  {
    id: "multifunctional",
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage: 399,
    name: "Multifuncional",
    categories: ["tool", "clothing"],
    requiresSkillModifyingItem: true,
    effect: { additionalSkill: true },
    effectDescription:
      "Só vale para item que modifica uma perícia. Escolha outra perícia com o mesmo atributo-chave: o item passa a funcionar também para ela (não vale para testes de ataque).",
  },
  {
    id: "penetrating",
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage: 399,
    name: "Penetrante",
    categories: ["weapon"],
    requires: ["cruel"],
    effect: { damageReductionIgnored: 5 },
    effectDescription:
      "A arma ignora 5 pontos da redução de dano; exige Cruel.",
  },
]);

import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Cavaleiro da Luz (pp. 73–75). Texto parafraseado.
export const knightOfLight: DistinctionSource = {
  id: "knight-of-light",
  name: "Cavaleiro da Luz",
  sourcePage: 73,
  summary:
    "Membro da Ordem da Luz, a cavalaria secular e gloriosa baseada nos dogmas de Khalmyr.",
  admission:
    "Normalmente se entra como escudeiro de um cavaleiro da Luz (cerca de uma década de treino). Aventureiros apresentam-se ao Castelo da Luz, em Norm (Bielefeld), conseguem um cavaleiro de boa reputação que os apadrinhe (e responda por sua honra), provam sua honra do modo exigido por ele e vencem um cavaleiro experiente em duelo não letal. O candidato precisa usar armadura pesada e as armas da cavalaria, saber cavalgar e não ser devoto de deuses desonrados. A sagração é uma cerimônia simples, com o candidato e o padrinho.",
  mark: {
    id: "light-order-etiquette",
    name: "Etiqueta da Ordem da Luz",
    description:
      "Você segue tanto o Código de Honra do cavaleiro quanto as Obrigações & Restrições de Khalmyr. Soma seu Carisma em Guerra e Nobreza e consegue hospedagem confortável e informações em qualquer lugar afiliado à Ordem.",
    effects: {
      skillAttributeBonuses: { war: "charisma", nobility: "charisma" },
    },
  },
  powers: [
    [
      "luz-ataque-subjugante",
      "Ataque Subjugante",
      {
        all: [{ trainedSkill: "fight" }, { attribute: "charisma", minimum: 1 }],
      },
      "Ao atacar com arma corpo a corpo, você pode gastar 2 PM: soma seu Carisma no ataque e +1d8 no dano (se já soma Carisma no ataque, recebe +2 no teste). Se causar dano, o alvo fica vulnerável.",
    ],
    [
      "luz-alazao-impressionante",
      "Alazão Impressionante",
      { all: [{ trainedSkill: "ride" }, { power: "luz-ataque-subjugante" }] },
      "Você recebe um cavalo de guerra parceiro veterano; se já tem montaria de outra habilidade, ela vira também um parceiro ajudante iniciante. Se perder a montaria, pode receber outra visitando o Castelo da Luz.",
    ],
    [
      "luz-alcunha",
      "Alcunha",
      { power: "luz-ataque-subjugante" },
      "Ao fazer um teste de perícia baseada em Carisma, você pode gastar PM (limitado ao total de poderes da distinção): +2 no teste por PM.",
    ],
    [
      "luz-armadura-da-integridade",
      "Armadura da Integridade",
      { all: [{ trainedSkill: "diplomacy" }, { power: "luz-alcunha" }] },
      "Na primeira rodada de um combate, com ação de movimento e 3 PM, faça um teste de Diplomacia: a cada 10 pontos do resultado, inimigos em alcance médio sofrem –1 nas rolagens de dano até o fim da cena ou até você ficar inconsciente.",
    ],
    [
      "luz-chamado-as-armas",
      "Chamado às Armas",
      {
        all: [
          { power: "comandar" },
          { distinctionPowers: 4, distinctionId: "knight-of-light" },
        ],
      },
      "Uma vez por rodada, com ação de movimento e 3 PM, você encoraja os companheiros: até o início do seu próximo turno, você e aliados em alcance curto que façam a ação agredir podem fazer um ataque adicional.",
    ],
  ],
};

import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Cavaleiro de Khalmyr (pp. 76–78). Texto parafraseado.
export const knightOfKhalmyr: DistinctionSource = {
  id: "knight-of-khalmyr",
  name: "Cavaleiro de Khalmyr",
  sourcePage: 76,
  summary:
    "Membro da Ordem de Khalmyr, a cavalaria monástica, humilde e rígida que segue a Norma.",
  admission:
    "Viajar até o Mosteiro de Khalmyr, nas Montanhas Lannestul, e ser aceito por um Líder de Destacamento após testes morais, de meditação e físicos (uma rejeição é definitiva). Após um mês de instrução recebe a Primeira Bênção, abre mão de sobrenome, título e posses que não caibam em um cavalo e parte em peregrinação de um ano combatendo o mal. Ao voltar, a Alta Cúpula o avalia (Segunda Bênção), ele passa um dia e uma noite em meditação e é sagrado cavaleiro de Khalmyr.",
  mark: {
    id: "follow-the-norm",
    name: "Seguir a Norma",
    description:
      "Você segue o Código da Norma e recebe +2 em Fortitude e Vontade. Código da Norma: nunca mentir, trapacear, roubar ou recusar ajuda a um inocente; não possuir títulos (como as habilidades de cavaleiro e nobre), itens mágicos criados por não devotos de Khalmyr nem objetos que não possa carregar consigo ou na montaria; não fixar residência por mais de 30 dias em uma comunidade nem receber benefícios de estruturas (bases, domínios). Se violar o código, você perde todos os PM e só os recupera no dia seguinte.",
    effects: { skillBonuses: { fortitude: 2, will: 2 } },
  },
  powers: [
    [
      "khalmyr-vitoria-da-ordem",
      "Vitória da Ordem",
      { all: [{ deity: "khalmyr" }, { trainedSkill: "fight" }] },
      "Ao atacar corpo a corpo, você pode gastar 2 PM: soma sua Sabedoria no ataque (se já faz isso, recebe +2) e +1d8 no dano.",
    ],
    [
      "khalmyr-campeao-abnegado",
      "Campeão Abnegado",
      {
        all: [
          { power: "ao-sabor-do-destino" },
          { power: "khalmyr-vitoria-da-ordem" },
        ],
      },
      "Os bônus de Ao Sabor do Destino são dobrados, e você pode usar itens litúrgicos fabricados por devotos de Khalmyr sem perder os benefícios desse poder.",
    ],
    [
      "khalmyr-corcel-santificado",
      "Corcel Santificado",
      {
        all: [{ trainedSkill: "ride" }, { power: "khalmyr-vitoria-da-ordem" }],
      },
      "Você recebe um cavalo de guerra parceiro veterano; se já tem montaria de outra habilidade, ela vira também um parceiro guardião iniciante. Se perder a montaria, pode receber outra visitando o Mosteiro de Khalmyr.",
    ],
    [
      "khalmyr-graca",
      "Graça de Khalmyr",
      {
        all: [
          { attribute: "wisdom", minimum: 2 },
          { power: "khalmyr-vitoria-da-ordem" },
        ],
      },
      "Ao fazer um teste de resistência ou sofrer um ataque, você pode gastar PM (limitado pela Sabedoria): +2 no teste ou na Defesa contra aquele ataque para cada PM.",
    ],
    [
      "khalmyr-manto-da-justica",
      "Manto da Justiça",
      {
        all: [
          { power: "khalmyr-vitoria-da-ordem" },
          { distinctionPowers: 2, distinctionId: "knight-of-khalmyr" },
        ],
      },
      "Por 3 PM você projeta uma aura de ordem de 9m de raio (sustentada). Dentro dela, você fica imune a medo e efeitos mentais; você e os aliados recebem redução de dano igual à sua Sabedoria; inimigos que comecem o turno na aura ficam enjoados por 1d6 rodadas (Vontade CD Sab evita e a criatura fica imune por 1 dia).",
    ],
  ],
};

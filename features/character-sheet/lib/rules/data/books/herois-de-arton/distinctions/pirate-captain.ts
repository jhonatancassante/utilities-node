import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Capitão do Conclave Pirata (Heróis de Arton, pp. 133–135). Texto parafraseado.
export const pirateCaptain: DistinctionSource = {
  id: "pirate-captain",
  name: "Capitão do Conclave Pirata",
  sourcePage: 133,
  summary:
    "Capitão de navio ligado ao Conclave Pirata do Mar Negro, que combate escravistas e puristas e conta com a Solidariedade Pirata.",
  admission:
    "Adquira um navio (de qualquer origem) e uma tripulação leal, cruze o Mar Negro e viaje até o Sentença. Diante da Dupla Coroa (Izzy Tarante e Sidius Tirallis), jure lealdade ao Conclave: entregar ao menos dez por cento dos saques, ajudar outros membros e caçar puristas. Em seguida, leve um saque significativo tomado de inimigos do Conclave para a ampliação do Sentença. Aceito o saque, você hasteia a bandeira do Conclave ao lado da sua.",
  mark: {
    id: "conclave-member",
    name: "Membro do Conclave",
    description:
      "Você recebe +2 em Acrobacia e Pilotagem e não sofre as penalidades por atacar à distância ou lançar magias a bordo de um veículo. Além disso, pode recorrer à Solidariedade Pirata: uma vez por aventura, solicita ajuda ao Conclave (resposta em 1d3 dias) na forma de pessoal (até quatro parceiros iniciantes ou um veterano), equipamento (até T$ 1.000 × seu nível) ou informações (escolher 20 em um teste para interrogar). A contrapartida é ajudar outros capitães.",
    effects: { skillBonuses: { acrobatics: 2, piloting: 2 } },
  },
  powers: [
    [
      "capitao-conclave-icar-a-bandeira-preta",
      "Içar a Bandeira Preta",
      {
        all: [
          { trainedSkill: "intimidation" },
          { trainedSkill: "piloting" },
          { classFeature: "audacity" },
        ],
      },
      "Uma vez por cena, você pode gastar uma ação de movimento e 5 PM para motivar aliados e assustar inimigos. Aliados em alcance curto recebem 5 PV e 1 PM temporários para cada poder da distinção, até o fim da cena. Inimigos em alcance curto ficam abalados por 1d4 rodadas (Vontade CD Car evita). Se sua bandeira já estiver visível no começo da cena, você usa o poder com ação livre e 3 PM.",
    ],
    [
      "capitao-conclave-lingua-afiada",
      "Língua Afiada",
      { power: "capitao-conclave-icar-a-bandeira-preta" },
      "Quando vence um teste oposto de Enganação contra uma criatura inteligente (Int –3 ou maior), você também pode causar 2d6 de dano psíquico não letal a ela para cada poder da distinção (uma vez por cena). Além disso, se usar Audácia em testes de Enganação, Diplomacia ou Intimidação, o custo diminui em –1 PM.",
    ],
    [
      "capitao-conclave-lutar-sujo",
      "Lutar Sujo",
      { power: "capitao-conclave-icar-a-bandeira-preta" },
      "Você pode fazer um teste de manobra para executar um truque sujo contra um inimigo. Se vencer, ele sofre uma condição à sua escolha entre cego, enjoado, lento ou surdo por 1 rodada, ou até usar uma ação padrão para se recompor.",
    ],
    [
      "capitao-conclave-sentenca-de-bolso",
      "Sentença de Bolso",
      {
        all: [
          { proficiency: "firearms" },
          { power: "capitao-conclave-icar-a-bandeira-preta" },
        ],
      },
      "Você recebe +2 em Intimidação e na margem de ameaça com armas de fogo, e causa +2d6 de dano com armas de fogo em oponentes desprevenidos.",
      { effects: { skillBonuses: { intimidation: 2 } } },
    ],
    [
      "capitao-conclave-vento-em-popa",
      "Vento em Popa",
      {
        all: [
          { trainedSkill: "piloting" },
          { power: "capitao-conclave-icar-a-bandeira-preta" },
          { power: "sea-legs" },
        ],
      },
      "Uma vez por rodada, você pode gastar 2 PM para realizar uma ação de movimento adicional. Se tiver Velocidade Ladina, em vez disso o custo dela diminui em –1 PM. Em ambos os casos o custo diminui em –1 PM (cumulativo) se você estiver a bordo de um veículo aquático. Se usar Audácia em testes de Acrobacia, Atletismo ou Pilotagem, o custo diminui em –1 PM.",
    ],
  ],
};

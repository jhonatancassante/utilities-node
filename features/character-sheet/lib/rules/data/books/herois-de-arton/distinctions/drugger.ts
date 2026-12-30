import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Drogadora (Heróis de Arton, pp. 154–156). Texto parafraseado.
export const drugger: DistinctionSource = {
  id: "drugger",
  name: "Drogadora",
  sourcePage: 154,
  summary:
    "Curandeira thera que usa o próprio corpo como laboratório, secretando remédios, poções e feromônios.",
  admission:
    "Construtos e mortos-vivos não conseguem se tornar drogadoras; em geral só mulheres humanoides aprendem as técnicas, com exceções. A candidata precisa ser aceita em uma comunidade thera que tenha drogadoras (voracis, pteros, ceratops, velocis), provar-se mais digna que as nascidas ali com grandes serviços ou missões e ser aceita pela drogadora local. Como não ficará na comunidade, ainda precisa demonstrar que vale a pena treiná-la (debates sobre tradições, profecias ou até duelos).",
  mark: {
    id: "healing-tradition",
    name: "Tradição da Cura",
    description:
      "Você pode usar Sabedoria como atributo-chave de Ofício (alquimista) em vez de Inteligência. Se já faz isso por outro efeito, em vez disso recebe +2 nessa perícia.",
    effects: {},
  },
  powers: [
    [
      "drogadora-curandeira-eximia",
      "Curandeira Exímia",
      {
        all: [
          { trainedSkill: "medicine" },
          { trainedSkill: "craft-alchemist" },
          { power: "vitalidade" },
        ],
      },
      "Seu corpo conta como uma maleta de medicamentos e instrumentos de Ofício (alquimista) e fornece um bônus nessas perícias igual ao total de poderes da distinção. Quando usa um preparado de cura que você fabricou, soma sua Constituição nos pontos de vida recuperados.",
    ],
    [
      "drogadora-aspersao-curativa",
      "Aspersão Curativa",
      { power: "drogadora-curandeira-eximia" },
      "Você pode gastar uma ação padrão e 3 PV (não temporários) para secretar um líquido curativo sobre uma criatura adjacente. Ela cura 3d6+3 PV ou uma condição entre abalado, apavorado, alquebrado, atordoado, cego, confuso, debilitado, enjoado, envenenado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, ofuscado, paralisado, pasmo ou surdo. A cada dois outros poderes da distinção, pode gastar mais 3 PV para curar mais 3d6+3 PV ou mais uma condição (em qualquer combinação). Os PV gastos só se recuperam com descanso.",
    ],
    [
      "drogadora-remedios-da-floresta",
      "Remédios da Floresta",
      { power: "drogadora-curandeira-eximia" },
      "Você aprende suas primeiras receitas de drogadora e pode gastar uma ação padrão para fabricar instantaneamente uma poção com elas. Você não paga o custo em tibares, mas gasta PV (não temporários) iguais ao custo em PM da magia, e a poção só dura até o fim da cena; os PV só se recuperam com descanso. Receitas: magias divinas ou arcanas usadas para fabricar poções. Você começa com receitas de 1º círculo em quantidade igual à sua Sabedoria e, para cada poder da distinção, aprende uma adicional, de até 2º círculo, por tradição oral (sem livro).",
    ],
    [
      "drogadora-laboratorio-natural",
      "Laboratório Natural",
      { power: "drogadora-remedios-da-floresta" },
      "Um número de vezes por dia igual ao seu total de poderes da distinção, você pode fazer um teste de Ofício (alquimista) para fabricar um item alquímico ou uma poção sem gastar tempo (mas ainda gasta as matérias-primas).",
    ],
    [
      "drogadora-perfume-intoxicante",
      "Perfume Intoxicante",
      { power: "drogadora-curandeira-eximia" },
      "Você recebe +2 em Adestramento e Diplomacia e, quando sofre um ataque corpo a corpo (acertado ou não), o atacante é marcado por seus feromônios até o fim da cena. Você e seus aliados ignoram a camuflagem de criaturas marcadas e recebem +2 em testes de ataque (corpo a corpo ou à distância) em alcance curto contra elas. A cada dois outros poderes da distinção, todos os bônus aumentam em +1.",
    ],
  ],
};

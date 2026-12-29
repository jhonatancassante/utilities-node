import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Sumo-Sacerdote (pp. 127–129). Texto parafraseado.
export const highPriest: DistinctionSource = {
  id: "high-priest",
  name: "Sumo-Sacerdote",
  sourcePage: 127,
  summary:
    "Líder espiritual máximo de um deus do Panteão, elo entre a divindade e seus devotos.",
  admission:
    "A escolha envolve mistério e muita competição, pois apenas uma pessoa ocupa o cargo por vez (salvo raros casos). O candidato precisa chamar a atenção da divindade com atos de extrema relevância para as crenças da religião: desafiar o atual sumo-sacerdote em combate ou outra disputa, ou resolver um conflito que ele falhou em resolver. Quando o escolhido é humilde e não almeja o posto, o processo ocorre discretamente (iluminação, facho de luz, aclamação ou recepção no reino do deus). Não há padrões: é a jornada de uma vida, e o mestre decide.",
  mark: {
    id: "divine-authority",
    name: "Autoridade Divina",
    description:
      "Você é a autoridade máxima em uma igreja reconhecida por outros membros de sua fé. Recebe o poder Autoridade Eclesiástica para sua divindade; se já tem esse poder, em vez disso recebe +2 em Religião e na CD de suas magias divinas.",
    effects: {},
  },
  powers: [
    [
      "sumo-protecao-divina",
      "Proteção Divina",
      { all: [{ trainedSkill: "religion" }, { hasDeity: true }] },
      "Você passa automaticamente em testes de resistência contra magias divinas lançadas por devotos de sua divindade.",
    ],
    [
      "sumo-bencao-do-patrono",
      "Bênção do Patrono",
      { power: "sumo-protecao-divina" },
      "Você recebe um poder concedido de seu deus, se cumprir os pré-requisitos, e pode gastar uma ação de movimento para trocar um de seus poderes concedidos por outro. Para cada outro poder da distinção, recebe um novo poder concedido (afeta só poderes recebidos por sua devoção).",
    ],
    [
      "sumo-evolucao-espiritual",
      "Evolução Espiritual",
      { power: "sumo-protecao-divina" },
      "Para cada poder da distinção, você recebe +5 PV e +2 PM, e a CD de suas magias divinas e de seus poderes concedidos por sua divindade aumenta em +1.",
      { effects: { perDistinctionPower: { hitPoints: 5, mana: 2 } } },
    ],
    [
      "sumo-presente-dos-deuses",
      "Presente dos Deuses",
      { power: "sumo-bencao-do-patrono" },
      "Você recebe a habilidade Magias como um clérigo de nível igual ao dobro dos poderes da distinção. Se já a possui, em vez disso soma sua Sabedoria ao limite de PM que pode gastar em magias divinas e ao seu total de PM (cumulativo com efeitos que já o fazem).",
    ],
    [
      "sumo-punicao-divina",
      "Punição Divina",
      { power: "sumo-bencao-do-patrono" },
      "Com ação padrão, você cancela as magias divinas e os poderes concedidos de um devoto de sua divindade em sua linha de visão (Vontade CD Sab, +1 por poder da distinção, evita e o devoto não pode ser punido por 1 dia). A punição é revertida por ação padrão sua ou por missão sagrada realizada como parte de um rito.",
    ],
  ],
};

import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Teurgista Hermético (pp. 133–135). Texto parafraseado.
export const hermeticTheurgist: DistinctionSource = {
  id: "hermetic-theurgist",
  name: "Teurgista Hermético",
  sourcePage: 133,
  summary:
    "Conjurador que une magia arcana e divina como aspectos de um mesmo poder universal.",
  admission:
    "O candidato estuda teoria e filosofia da magia em um instituto de magia arcana de grande prestígio (Academia Arcana, Wynlla, Ubani), dedicando-se só a isso por um ou dois meses e passando nas provas. Depois, é aceito em um templo de Wynna ou Kallyadranoch como estudante de teoria mística (difícil, pois poucos têm centros de estudo teórico) e fica ao menos mais um mês imerso em estudos e tarefas. Por fim, elabora uma teoria que una os dois lados da origem da magia arcana e a apresenta a estudiosos: todos devem entender, ninguém pode dormir e ele não pode ser chamado de charlatão ou herege.",
  mark: {
    id: "hermetic-principle",
    name: "Princípio Hermético",
    description:
      "Você é considerado um conjurador tanto arcano quanto divino, e suas magias são consideradas tanto arcanas quanto divinas.",
    effects: {},
  },
  powers: [
    [
      "teurgista-conjuracao-unificada",
      "Conjuração Unificada",
      {
        all: [
          { trainedSkill: "mysticism" },
          { trainedSkill: "religion" },
          { spellCircle: 1 },
        ],
      },
      "Escolha um dos seus atributos-chave de magias: você pode usá-lo como atributo-chave de todas as suas magias e habilidades relacionadas, exceto no cálculo de PM. Restrições que afetem qualquer um dos tipos de magia (como armaduras e magias arcanas) passam a afetar ambos. Exige as habilidades Magias (arcanas) e Magias (divinas).",
    ],
    [
      "teurgista-conhecimento-adaptavel",
      "Conhecimento Adaptável",
      { power: "teurgista-conjuracao-unificada" },
      "Ao falhar em um teste de Misticismo ou Religião, você pode gastar 1 PM para repeti-lo usando a outra perícia.",
    ],
    [
      "teurgista-teurgia-aplicada",
      "Teurgia Aplicada",
      { power: "teurgista-conjuracao-unificada" },
      "Escolha duas de suas classes com Magias, uma para magias arcanas e outra para divinas: você soma o total de poderes da distinção ao nível de cada uma (até o seu nível de personagem) para determinar o total de PM que pode gastar nessas magias e os círculos máximos a que tem acesso.",
    ],
    [
      "teurgista-vontade-sobre-materia",
      "Vontade Sobre Matéria",
      { power: "teurgista-teurgia-aplicada" },
      "Ao lançar uma magia, você pode pagar +1 PM para que ela ignore imunidades e resistências baseadas em sua escola ou tipo (arcana ou divina).",
    ],
    [
      "teurgista-zenite-teurgico",
      "Zênite Teúrgico",
      {
        all: [
          { power: "teurgista-conhecimento-adaptavel" },
          { power: "teurgista-teurgia-aplicada" },
        ],
      },
      "Ao lançar uma magia que causa dano, você pode aplicar a ela efeitos específicos de um tipo de dano como se fosse de todos os tipos (por exemplo, usar um cetro elemental de fogo com Adaga Mental).",
    ],
  ],
};

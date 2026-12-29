import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Forjador Litúrgico (pp. 92–94). Texto parafraseado.
export const liturgicalForger: DistinctionSource = {
  id: "liturgical-forger",
  name: "Forjador Litúrgico",
  sourcePage: 92,
  summary:
    "Ferreiro e guerreiro da Ordem dos Forjadores Litúrgicos de Arsenal, que testa combatentes e presenteia os dignos com armas.",
  admission:
    "Ser devoto de Arsenal, ferreiro e armeiro exímio. Encontrar a Ordem (em grandes templos de Arsenal ou campos de batalha) e duelar com um forjador, aceitando entregar as armas se perder; se for considerado digno, é enviado ao templo secreto, onde passa seis meses (em etapas) forjando seis armas, cada uma melhor que a anterior. No teste final, enfrenta um professor usando só as armas que forjou (se perder, treina mais um mês e forja outra arma). Vencendo, toma as armas do professor, passa por uma cerimônia de iniciação e recebe o elmo da ordem.",
  mark: {
    id: "sacred-smith",
    name: "Ferreiro Sagrado",
    description:
      "Você recebe +2 em Ofício (armeiro) e nas rolagens de dano com armas que tenha fabricado.",
    effects: {},
  },
  powers: [
    [
      "forjador-virtude-do-forjador",
      "Virtude do Forjador",
      {
        all: [
          { trainedSkill: "fight" },
          { trainedSkill: "craft" },
          { deity: "arsenal" },
          { minGrantedPowers: 1 },
        ],
      },
      "Você pode fabricar armas superiores com uma melhoria; para cada outro poder da distinção, com uma melhoria adicional (máximo de 4). Se aprender a fabricar armas superiores por outra habilidade, gasta metade do tempo. Exige treinamento em Ofício (armeiro).",
    ],
    [
      "forjador-armamento-sagrado",
      "Armamento Sagrado",
      {
        all: [
          { power: "bless-weapon" },
          { power: "forjador-virtude-do-forjador" },
        ],
      },
      "O custo de Abençoar Arma diminui em –1 PM e você pode usá-lo com qualquer arma que tenha fabricado.",
    ],
    [
      "forjador-armamento-trabalhado",
      "Armamento Trabalhado",
      {
        all: [
          { power: "conjurar-arma" },
          { power: "forjador-forja-devocional" },
        ],
      },
      "Ao usar Conjurar Arma, você pode gastar PM adicionais iguais ao dobro do total de poderes da distinção: a cada 2 PM a arma recebe uma melhoria à escolha (máximo de 4). Se pagar 10 PM adicionais, além das melhorias a arma recebe um encanto à escolha.",
    ],
    [
      "forjador-desprezo-pelo-ordinario",
      "Desprezo pelo Ordinário",
      { power: "forjador-forja-devocional" },
      "Sempre que sofre dano não mágico, você pode gastar 2 PM para reduzir esse dano à metade.",
    ],
    [
      "forjador-forja-devocional",
      "Forja Devocional",
      { power: "forjador-virtude-do-forjador" },
      "Você transplanta encantos de outras armas para armas que fabricou: gasta metade do tempo de fabricar a arma mágica e passa em Ofício (armeiro) contra a CD de fabricação dela. A arma de origem perde os encantos, que vão para a sua (respeitando pré-requisitos e o limite de encantos).",
    ],
  ],
};

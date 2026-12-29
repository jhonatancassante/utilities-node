import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Bruxo da Tormenta (Heróis de Arton, pp. 121–123). Texto parafraseado.
export const tormentaWarlock: DistinctionSource = {
  id: "tormenta-warlock",
  name: "Bruxo da Tormenta",
  sourcePage: 121,
  summary:
    "Conjurador arcano que estuda a Tempestade Rubra em um centro de ensino avançado e alimenta suas magias com pontos de insanidade (PI).",
  admission:
    "Encontre um centro de ensino arcano avançado o bastante para lidar com a Tormenta (como a Academia Arcana), seja aceito, assista a aulas e leia os materiais exigidos, reportando seu progresso. Quando a instituição julgar o aprendizado suficiente, faça uma pesquisa independente com contato direto com os lefeu (área de Tormenta, culto etc.), descubra algo novo sobre eles e apresente um tratado a uma banca de professores. Se for aprovado, torna-se bruxo da Tormenta.",
  mark: {
    id: "controlled-insanity",
    name: "Insanidade Controlada",
    description:
      "Quando lança uma magia, você pode receber pontos de insanidade (PI) até o círculo da magia; cada PI recebido paga 1 PM do custo. Seu limite é 5 × seu total de poderes da Tormenta; acima da metade do limite você fica frustrado e, ao alcançá-lo, alquebrado e esmorecido. Os PI são removidos por descanso, à taxa de 1 PI por nível. Os PI são controlados por você na ficha de jogo; o sistema não os contabiliza.",
    effects: {},
  },
  powers: [
    [
      "bruxo-tormenta-conjuracao-insana",
      "Conjuração Insana",
      {
        all: [
          { attribute: "intelligence", minimum: 2 },
          { classPath: { classId: "arcanist", paths: ["wizard", "witch"] } },
          { minPowers: 1 },
        ],
      },
      "Quando lança uma magia, você pode receber PI até o total de poderes da distinção que você possui. Se fizer isso, a CD da magia aumenta em +1 por PI recebido.",
    ],
    [
      "bruxo-tormenta-corromper-magia",
      "Corromper Magia",
      {
        all: [
          { power: "bruxo-tormenta-magia-antiaberrante" },
          { power: "bruxo-tormenta-resistencia-a-tormenta" },
        ],
      },
      "Quando lança uma magia de dano, você pode receber PI até o total de poderes da distinção que possui. Para cada PI recebido, a magia causa +1d6 pontos de dano de essência.",
    ],
    [
      "bruxo-tormenta-escudo-rubro",
      "Escudo Rubro",
      { power: "bruxo-tormenta-resistencia-a-tormenta" },
      "Quando faz um teste de resistência ou sofre dano, você pode receber PI até o total de poderes da distinção que possui. Para cada PI recebido, você recebe +2 nesse teste de resistência ou 5 pontos de RD contra esse dano. Esses benefícios são dobrados contra efeitos da Tormenta, de suas criaturas e de devotos de Aharadak.",
    ],
    [
      "bruxo-tormenta-magia-antiaberrante",
      "Magia Antiaberrante",
      { power: "bruxo-tormenta-conjuracao-insana" },
      "Quando lança uma magia, você pode receber PI igual ao círculo dela. Se fizer isso, a magia ignora 10 pontos de RD dos alvos e, se algum deles for lefeu, ignora também suas imunidades.",
    ],
    [
      "bruxo-tormenta-resistencia-a-tormenta",
      "Resistência à Tormenta",
      { power: "bruxo-tormenta-conjuracao-insana" },
      "Você aprende e pode lançar Resistência a Energia. Se já a conhece, seu custo diminui em –1 PM. Além disso, ela recebe o aprimoramento +2 PM: o alvo é protegido de certos efeitos de áreas de Tormenta e templos de Aharadak (não fica frustrado, seus itens mágicos não perdem encantos e ele recebe +5 em testes de resistência contra Fenômenos Rubros).",
    ],
  ],
};

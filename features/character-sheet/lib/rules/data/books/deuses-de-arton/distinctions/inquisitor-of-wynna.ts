import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Inquisidor de Wynna (pp. 105–107). Texto parafraseado.
export const inquisitorOfWynna: DistinctionSource = {
  id: "inquisitor-of-wynna",
  name: "Inquisidor de Wynna",
  sourcePage: 105,
  summary:
    "Paladino que adota Wynna como padroeira e zela para que a magia não seja usada para o mal, protegendo os conjuradores.",
  admission:
    "Ser paladino e conhecer ao menos a teoria da magia arcana (lançar magias arcanas simples ajuda). O candidato se apresenta a um templo de inquisidores e recebe um instrutor único, que o faz segui-lo por tempo indeterminado, impondo desafios e dilemas arbitrários sem ajuda dos companheiros; após cada um, o candidato explica a lição aprendida. Desistir ou reclamar encerra para sempre a chance. No fim, identifica um local com um problema arcano e preside um tribunal como juiz; se a sentença coincidir com a do mestre, é iniciado.",
  mark: {
    id: "adoptive-patroness",
    name: "Padroeira Adotiva",
    description:
      "Você recebe o poder Centelha Mágica, mas continua sendo paladino e devoto de sua divindade original. Além disso, quando escolhe o poder Orar, pode aprender também magias arcanas de 1º círculo como se fossem divinas.",
    effects: {},
  },
  powers: [
    [
      "inquisidor-golpe-purificador",
      "Golpe Purificador",
      {
        all: [
          { classFeature: "blessed" },
          { classFeature: "divine-strike-1d8" },
        ],
      },
      "Ao usar Golpe Divino, você pode gastar 2 PM para transformá-lo em golpe purificador: se acertar, além do dano causa um efeito semelhante a Dissipar Magia no alvo, usando o resultado do ataque no lugar do teste de Misticismo.",
    ],
    [
      "inquisidor-magia-sagrada",
      "Magia Sagrada",
      {
        all: [{ power: "inquisidor-golpe-purificador" }, { power: "prayer" }],
      },
      "Ao lançar uma magia que causa dano, você pode gastar 2 PM para receber +2 na CD e +1d8 no dano da magia. Para cada outro poder da distinção, pode gastar +1 PM para aumentar o dano em +1d8.",
    ],
    [
      "inquisidor-pira-da-inquisicao",
      "Pira da Inquisição",
      {
        all: [
          { classFeature: "holy-aura" },
          { power: "inquisidor-golpe-purificador" },
        ],
      },
      "Enquanto sua Aura Sagrada estiver ativa, no início dos seus turnos você gera um efeito semelhante a Dissipar Magia (usando Vontade no lugar de Misticismo) em criaturas e objetos à sua escolha na área. Para cada círculo de magia dissipada, o conjurador sofre 1d8+1 de dano de essência.",
    ],
    [
      "inquisidor-refletir-magia",
      "Refletir Magia",
      { distinctionPowers: 2, distinctionId: "inquisitor-of-wynna" },
      "Ao passar em um teste de resistência contra uma habilidade mágica, você pode gastar 6 PM para refletir o efeito de volta à fonte: você não sofre nada (outros alvos são afetados normalmente) e a fonte é afetada como se fosse um dos alvos originais, com direito às resistências.",
    ],
    [
      "inquisidor-veredito-inquisitorial",
      "Veredito Inquisitorial",
      {
        all: [
          { power: "inquisidor-golpe-purificador" },
          { distinctionPowers: 4, distinctionId: "inquisitor-of-wynna" },
        ],
      },
      "Ao usar Golpe Purificador, você pode gastar +6 PM: se acertar, atrapalha o fluxo de mana do alvo — até o fim da cena, na próxima ação do alvo com custo em PM ele faz Vontade oposta ao seu ataque; se falhar, a ação não tem efeito (os PM são gastos).",
    ],
  ],
};

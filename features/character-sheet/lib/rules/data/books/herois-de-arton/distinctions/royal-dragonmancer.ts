import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Dracomante Real (Heróis de Arton, pp. 151–153). Texto parafraseado.
export const royalDragonmancer: DistinctionSource = {
  id: "royal-dragonmancer",
  name: "Dracomante Real",
  sourcePage: 151,
  summary:
    "Mago em busca do poder absoluto, que estuda a magia de um Dragão-Real e adquire parte de sua essência elemental.",
  admission:
    "O candidato deve ser um mago e manter a ambição em segredo: dracomantes reais tentam matar quem siga outro Dragão-Real. Precisa ter contato direto com um efeito de uma magia do Dragão-Real que quer estudar (analisar o dano, coletar resíduos, pesquisar a fundo) e enxergar o dragão com clareza, sentir seu cheiro e vislumbrar sua glória. No caso de Beluhga, é preciso contato com alguma presença viva dela, como sua voz espiritual. Para Benthos, que não domina magia arcana, o candidato precisa invocá-lo de seu covil subaquático e lidar com as consequências.",
  mark: {
    id: "draconic-master",
    name: "Mestre Dracônico",
    description:
      "Escolha um Dragão-Real como mestre, entre Beluhga (frio ou luz), Benthos (ácido), Hydora (eletricidade), Mzzileyn (trevas), Sckhar (fogo), Tarso (trevas) e Zadbblein (veneno). A escolha não muda. Quando você lança uma magia de dano ou perda de PV do mesmo tipo da essência de seu mestre, ela causa +2 pontos de dano ou perda de PV.",
    effects: {},
  },
  powers: [
    [
      "dracomante-afinidade-draconica",
      "Afinidade Dracônica",
      { classId: "arcanist", minClassLevel: 5 },
      "Você recebe +2 na CD de suas magias que causam dano do tipo da essência dracônica de seu mestre e, para cada poder da distinção, recebe redução 3 contra esse tipo de dano. Exige 5º nível de Mago.",
    ],
    [
      "dracomante-dracomancia",
      "Dracomancia",
      { power: "dracomante-afinidade-draconica" },
      "Quando lança uma magia, você recebe redução de dano 5 e resistência a magia +5 até o início de seu próximo turno.",
    ],
    [
      "dracomante-majestade-elemental",
      "Majestade Elemental",
      {
        all: [{ spellCircle: 3 }, { power: "dracomante-dracomancia" }],
      },
      "Suas magias que causam dano do mesmo tipo da essência dracônica de seu mestre ignoram até 20 pontos de RD e, contra criaturas imunes, ainda causam metade do dano. Exige lançar magias arcanas de 3º círculo.",
    ],
    [
      "dracomante-verdadeiro-poder",
      "Verdadeiro Poder",
      {
        all: [
          { spellCircle: 4 },
          { distinctionPowers: 4, distinctionId: "royal-dragonmancer" },
        ],
      },
      "Você aprende e pode lançar Metamorfose e, sob o efeito dela, pode lançar magias normalmente. Alternativamente, com Ameaças de Arton, aprende Transformação em Dragão, sem componente material para virar um dragão do tipo da essência de seu mestre. Se aprender a magia novamente, seu custo diminui em –1 PM. Exige lançar magias arcanas de 4º círculo.",
    ],
    [
      "dracomante-memoria-draconica",
      "Memória Dracônica",
      { power: "dracomante-dracomancia" },
      "Você pode memorizar por dia um número de magias adicionais igual ao total de poderes da distinção, mas só magias que causam dano do mesmo tipo da essência de seu mestre.",
    ],
  ],
};

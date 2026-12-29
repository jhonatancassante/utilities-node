import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mestre Mahou-Jutsu (Heróis de Arton, pp. 193–195). Texto parafraseado.
export const mahouJutsuMaster: DistinctionSource = {
  id: "mahou-jutsu-master",
  name: "Mestre Mahou-Jutsu",
  sourcePage: 193,
  summary:
    "Artista marcial arcano que combina golpes desarmados e gestos mágicos, conjurando quase simultaneamente a socos e chutes.",
  admission:
    "O candidato precisa encontrar um mestre (raríssimos em Arton: Mestre Chibi, sílfide na Academia Arcana, e Mestre Masaru Yudai, em Vectora; há rumores de um gênio das trevas em Lin-Wu) e convencê-lo de que merece o treinamento. Cada mestre tem seus critérios. Em geral, o candidato prova aptidão em combate desarmado e no caminho arcano com dois desafios, um superado só com os punhos e outro só com magia. A prova mais tradicional é o círculo de luz: no centro de dois círculos de velas apagadas, ele enfrenta dois mashin de fogo, um imune a magia e outro imune a ataques físicos.",
  mark: {
    id: "mystic-palm",
    name: "Palma Mística",
    description:
      "Enquanto tiver pelo menos uma mão livre, você recebe +2 em testes de ataque realizados como parte de magias (como o aprimoramento de Toque Chocante) e na CD de suas magias arcanas contra alvos em seu alcance corpo a corpo.",
    effects: {},
  },
  powers: [
    [
      "mahou-jutsu-mahou-jutsu",
      "Mahou-jutsu",
      {
        all: [
          { classFeature: "spellcasting" },
          { trainedSkill: "mysticism" },
          {
            any: [{ power: "brawling" }, { power: "estilo-desarmado" }],
          },
        ],
      },
      "Uma vez por rodada, quando usa a ação agredir para fazer dois ou mais ataques desarmados, você pode gastar 2 PM para lançar uma magia arcana com execução de movimento ou padrão como ação livre. O círculo máximo das magias lançadas assim é limitado pela quantidade de poderes da distinção.",
    ],
    [
      "mahou-jutsu-defesa-da-magia",
      "Defesa da Magia",
      { power: "mahou-jutsu-mahou-jutsu" },
      "Quando lança uma magia arcana, você recebe PV temporários iguais a 5 vezes o círculo da magia, até o início do seu próximo turno.",
    ],
    [
      "mahou-jutsu-determinacao-da-dor",
      "Determinação da Dor",
      {
        all: [
          { attribute: "constitution", minimum: 1 },
          { power: "mahou-jutsu-mahou-jutsu" },
        ],
      },
      "Você soma sua Constituição nos testes de Vontade para concentração em magias. Além disso, quando sofre dano, soma sua Constituição ao seu limite de PM para magias arcanas até o fim do seu próximo turno.",
    ],
    [
      "mahou-jutsu-punho-arcano",
      "Punho Arcano",
      { power: "mahou-jutsu-mahou-jutsu" },
      "Uma vez por rodada, quando lança uma magia arcana com alcance de toque e execução de movimento ou padrão, você pode gastar 2 PM para fazer um ataque desarmado contra o alvo da magia como ação livre. Se acertar, a CD da magia aumenta em +1, mais +1 para cada dois outros poderes da distinção.",
    ],
    [
      "mahou-jutsu-esplendor-vitorioso-inigualavel",
      "Esplendor Vitorioso Inigualável",
      {
        all: [{ spellCircle: 2 }, { power: "mahou-jutsu-punho-arcano" }],
      },
      "Quando lança uma magia de dano, você pode gastar 10 PV para infundi-la com sua força vital. Se fizer isso, soma sua Constituição à CD da magia e o dano básico de seu ataque desarmado ao dano dela.",
    ],
  ],
};

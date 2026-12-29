import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Campeão de Dojo (Heróis de Arton, pp. 130–132). Texto parafraseado.
export const dojoChampion: DistinctionSource = {
  id: "dojo-champion",
  name: "Campeão de Dojo",
  sourcePage: 130,
  summary:
    "Artista marcial de tradição tamuraniana, treinado desde cedo em um dojo, que combina golpes desarmados, armas tradicionais e controle do próprio corpo.",
  admission:
    "Treine em um dojo tradicional tamuraniano durante toda a vida (ou boa parte dela), sem aprender técnicas de fora do estilo, e volte ao dojo com regularidade para relatar façanhas e treinar. Vença os colegas de dojo, aprenda as lições do mestre e, por fim, vença o próprio mestre (e o campeão anterior, se houver). O título precisa ser defendido: se um novo candidato o desafiar e vencer, você deixa de ser campeão.",
  mark: {
    id: "martial-focus",
    name: "Foco Marcial",
    description:
      "Você pode gastar uma ação de movimento para receber +1d8 na rolagem de dano de seu próximo ataque desarmado feito nessa rodada.",
    effects: {},
  },
  powers: [
    [
      "campeao-dojo-golpe-concentrado",
      "Golpe Concentrado",
      {
        all: [{ attribute: "wisdom", minimum: 2 }, { power: "brawling" }],
      },
      "Você pode gastar uma ação de movimento e 2 PM para se concentrar em seus golpes. Até o fim da cena, você recebe +1d8 em suas rolagens de dano desarmado.",
    ],
    [
      "campeao-dojo-caminhar-do-dragao",
      "Caminhar do Dragão",
      {
        all: [
          { trainedSkill: "athletics" },
          { power: "campeao-dojo-golpe-concentrado" },
        ],
      },
      "Você recebe +5 em Atletismo e pode gastar 1 PM para “correr no ar” por 1 rodada, como se tivesse deslocamento de voo igual ao seu deslocamento base. Deve terminar o movimento sobre o chão ou outra superfície firme, ou cairá.",
      { effects: { skillBonuses: { athletics: 5 } } },
    ],
    [
      "campeao-dojo-controlar-a-respiracao",
      "Controlar a Respiração",
      { power: "campeao-dojo-golpe-concentrado" },
      "Você pode gastar uma ação de movimento e PM limitados por sua Sabedoria. Para cada PM gasto, recupera 2d6 pontos de vida. Para cada dois outros poderes da distinção, cada dado de cura aumenta em um passo.",
    ],
    [
      "campeao-dojo-caminho-da-mao-armada",
      "Caminho da Mão Armada",
      { power: "campeao-dojo-golpe-concentrado" },
      "Escolha três armas corpo a corpo com as quais tenha proficiência. Para você, elas contam como ataques desarmados para efeitos que interagem com eles e, ao atacar com uma delas, você pode usar o dano básico da arma ou seu dano desarmado, o que for melhor.",
    ],
    [
      "campeao-dojo-sentidos-do-tigre",
      "Sentidos do Tigre",
      { power: "campeao-dojo-golpe-concentrado" },
      "Você soma sua Sabedoria na Defesa e em Reflexos. Exige liberdade de movimentos (não funciona com armadura pesada ou na condição imóvel).",
    ],
  ],
};

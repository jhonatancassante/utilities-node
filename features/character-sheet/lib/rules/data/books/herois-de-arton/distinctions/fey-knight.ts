import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Cavaleiro Feérico (Heróis de Arton, pp. 142–144). Texto parafraseado.
export const feyKnight: DistinctionSource = {
  id: "fey-knight",
  name: "Cavaleiro Feérico",
  sourcePage: 142,
  summary:
    "Guerreiro élfico tocado pelas fadas, que une espada, magia e arte em combate e vive em harmonia com a natureza.",
  admission:
    "Antigamente, o chamado vinha em um sonho enviado por Glórienn e o treino durava oito invernos na Morada do Eterno Valor. Hoje, o candidato precisa encontrar um mestre e passar um inverno inteiro treinando isolado com ele, aprendendo as artes da guerra, a história dos elfos e os caminhos das fadas, e demonstrando harmonia com a natureza. No inverno seguinte, volta ao mentor com uma oferenda digna escolhida por si (a cabeça de um inimigo poderoso, uma armadura élfica, uma flor única...). Se o mentor recusar, o candidato tenta de novo no inverno seguinte.",
  mark: {
    id: "fey-connection",
    name: "Conexão Feérica",
    description:
      "Você recebe a habilidade Empatia Selvagem e +1 PM para cada poder da distinção que possuir.",
    effects: { perDistinctionPower: { mana: 1 } },
  },
  powers: [
    [
      "feerico-arte-elfica",
      "Arte Élfica",
      {
        all: [
          { classFeature: "spellcasting" },
          { trainedSkill: "performance" },
          { trainedSkill: "fight" },
          { power: "foco-em-arma" },
        ],
      },
      "Uma vez por rodada, quando acerta um ataque com espada longa ou florete, você pode gastar 2 PM para ativar uma Música de bardo ou lançar uma magia arcana com execução de ação de movimento ou padrão como ação livre. O círculo máximo de magias que você pode lançar com este poder é limitado pela quantidade de poderes da distinção. Exige Foco em Arma (espada longa ou florete).",
    ],
    [
      "feerico-arma-da-floresta",
      "Arma da Floresta",
      { power: "feerico-arte-elfica" },
      "Você pode gastar 1 PM para invocar elementos naturais (madeira, folhas, pólen) e cobrir uma espada longa ou florete. O dano da arma é considerado mágico e aumenta em um passo até o fim da cena. Em uma floresta, o efeito dura 1 dia, ou até você sair dela.",
    ],
    [
      "feerico-armadura-da-floresta",
      "Armadura da Floresta",
      { power: "feerico-arte-elfica" },
      "Você recebe uma armadura completa feita de madeira levíssima, folhas e flores. Ela não reduz seu deslocamento, e com ela você soma sua Destreza na Defesa e lança magias arcanas sem testes de Misticismo. A cada dois outros poderes da distinção, ela recebe uma melhoria à sua escolha cujos pré-requisitos cumpra (exceto material especial). Se outra criatura tentar vesti-la, ela murcha; se for destruída, renasce ao seu redor em 1 dia.",
    ],
    [
      "feerico-flagelo-dos-duyshidakk",
      "Flagelo dos Duyshidakk",
      { power: "feerico-arte-elfica" },
      "Você soma seu total de poderes da distinção em rolagens de dano contra bandos, enxames e duyshidakk. Além disso, uma vez por rodada, ao reduzir um oponente a 0 PV ou menos com ataque corpo a corpo, você pode gastar 2 PM para percorrer até seu deslocamento e fazer um ataque corpo a corpo contra outro inimigo.",
    ],
    [
      "feerico-laminas-feericas",
      "Lâminas Feéricas",
      { power: "feerico-arte-elfica" },
      "Para você, espadas longas são armas ágeis. Quando usa espada longa ou florete, você soma o círculo máximo de magias que pode lançar ao dano e aumenta a margem de ameaça em +1 para cada dois poderes da distinção.",
    ],
    [
      "feerico-montaria-feerica",
      "Montaria Feérica",
      {
        all: [{ trainedSkill: "ride" }, { power: "feerico-arte-elfica" }],
      },
      "Você recebe um parceiro montaria veterano, escolhido entre cavalo de guerra, trobo ou outra criatura de natureza feérica (a critério do mestre). Se já tem uma montaria de outra habilidade, ela se torna também um parceiro combatente iniciante. Você recebe +5 em testes de Cavalgar para correr e saltar com a montaria. Se a perder, treina outra em uma semana.",
    ],
  ],
};

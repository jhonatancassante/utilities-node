import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mago de Batalha de Wynlla (Heróis de Arton, pp. 178–180). Texto parafraseado.
export const wynllaBattleMage: DistinctionSource = {
  id: "wynlla-battle-mage",
  name: "Mago de Batalha de Wynlla",
  sourcePage: 178,
  summary:
    "Conjurador militar do Reino da Magia, treinado em Sophand para lançar magias destrutivas de armadura e usar itens esotéricos como armas.",
  admission:
    "Só quem lança magias arcanas, quase sempre naturais de Wynlla (estrangeiros precisam de autorização especial e passam por teste mais rigoroso). O candidato se apresenta no Centro de Treinamento Arcano Militar, em Sophand, nas janelas de recrutamento, e passa por uma peneira de um dia (exercícios físicos, provas arcanas, lutas, exames e testes de coragem); cerca de um décimo é aceito. Segue-se o treinamento básico de seis meses isolado no Centro, em que cerca de metade é rejeitada para sempre. Depois, serve dois anos no exército de Wynlla (ou passa por um teste adicional para ter mais autonomia).",
  mark: {
    id: "esoteric-armament",
    name: "Armamento Esotérico",
    description:
      "Quando você usa um item esotérico para lançar uma magia, a CD para resistir a ela aumenta em +1.",
    effects: {},
  },
  powers: [
    [
      "mago-batalha-conjurador-encouracado",
      "Conjurador Encouraçado",
      {
        all: [
          { classFeature: "spellcasting" },
          { spellCircle: 2 },
          { trainedSkill: "mysticism" },
          { power: "arcane-battle" },
        ],
      },
      "Você recebe proficiência com armaduras pesadas e pode lançar magias arcanas de armadura sem testes de Misticismo. Para cada outro poder da distinção, recebe +1 na Defesa com armaduras pesadas.",
    ],
    [
      "mago-batalha-arsenal-arcano",
      "Arsenal Arcano",
      {
        all: [
          {
            any: [{ trainedSkill: "fight" }, { trainedSkill: "aim" }],
          },
          { power: "mago-batalha-conjurador-encouracado" },
        ],
      },
      "Você recebe proficiência com armas marciais e pode usar armas como se fossem itens esotéricos. Ao usar uma arma assim, pode somar o bônus de dano de melhorias e encantos da arma ao de Arcano de Batalha. O material especial da arma afeta suas magias com seu efeito de esotérico. Você pode trocar o atributo de dano da arma pelo atributo-chave de magias.",
    ],
    [
      "mago-batalha-conjuracao-magibelica",
      "Conjuração Magibélica",
      { power: "mago-batalha-conjurador-encouracado" },
      "Ao lançar uma magia, faça um teste de Misticismo (CD 10 + custo em PM da magia, +5 por teste anterior na cena). Se passar, aplica uma técnica conhecida à magia; se falhar, fica fatigado até o fim da cena (cumulativo, mesmo que seja imune). O tempo de execução aumenta em um passo (não vale para reação ou execução maior que padrão). Escolha uma técnica (a escolha não muda) e, para cada outro poder da distinção diferente (exceto Conjurador Encouraçado), pode escolher outra. Expandir: área +3m, +3m a cada dois outros poderes. Fortalecer: um dado de dano adicional do mesmo tipo, +1 a cada dois outros poderes. Intensificar: ignora 5 pontos de RD, +5 a cada dois outros poderes. Potencializar: limite de PM da magia +2, +1 a cada dois outros poderes (sem aumentar a CD deste poder).",
    ],
    [
      "mago-batalha-guarda-magica",
      "Guarda Mágica",
      {
        all: [
          { trainedSkill: "fortitude" },
          { power: "mago-batalha-conjurador-encouracado" },
        ],
      },
      "Quando lança uma magia arcana, você recebe PV temporários, até o início do seu próximo turno, iguais ao total de PM gastos na magia.",
    ],
    [
      "mago-batalha-infantaria-arcana",
      "Infantaria Arcana",
      {
        all: [
          { trainedSkill: "war" },
          { power: "mago-batalha-conjurador-encouracado" },
        ],
      },
      "Se lançar uma magia empunhando um item esotérico, você soma seu total de poderes da distinção ao bônus de dano de Arcano de Batalha. Criaturas que rolem 1 no teste de resistência de uma magia de dano sua sofrem +50% de dano. Exige ter vencido dez combates usando um item esotérico (o sistema não confere isso).",
    ],
  ],
};

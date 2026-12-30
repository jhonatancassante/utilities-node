import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Carteador (Heróis de Arton, pp. 136–138). Texto parafraseado.
export const cardSharp: DistinctionSource = {
  id: "card-sharp",
  name: "Carteador",
  sourcePage: 136,
  summary:
    "Artista dos jogos de azar que enxerga a realidade como uma mesa de jogo e trapaceia as próprias regras do mundo.",
  admission:
    "O candidato vence três partidas de jogos de azar contra oponentes que também dominam o jogo (nunca amigos ou aliados): uma apostando dinheiro suficiente para afundá-lo em dívidas por anos, outra apostando a própria vida e outra apostando a própria alma. Depois, desafia outro carteador para um jogo cujo prêmio são as capacidades dele; se vencer, torna-se carteador e o oponente perde os poderes (e precisa passar pela admissão de novo).",
  mark: {
    id: "beginners-luck",
    name: "Sorte de Principiante",
    description:
      "Você aprende e pode lançar Orientação, mas apenas em você mesmo e apenas para testes de Jogatina. Alternativamente, se possuir Deuses de Arton, aprende e pode lançar Sorriso da Fortuna (atributo-chave Carisma) e pode usá-la em jogos mágicos. Em ambos os casos, não é uma habilidade mágica: provém de sua capacidade de torcer sutilmente as regras do jogo (magia simulada).",
    effects: {},
  },
  powers: [
    [
      "carteador-dado-viciado",
      "Dado Viciado",
      { trainedSkill: "gambling" },
      "No início de cada cena, você recebe 1d6 como dado de auxílio, +1d6 para cada outros dois poderes da distinção. Ao fazer um teste de perícia, você pode pagar 1 PM por dado de auxílio gasto e somar o resultado como bônus no teste. Se rolar mais de um dado de auxílio e pelo menos dois tiverem resultado igual, você ganha 1 PM temporário por dado igual.",
    ],
    [
      "carteador-as-na-manga",
      "Ás na Manga",
      { power: "carteador-dado-viciado" },
      "Quando faz um teste de perícia, você pode gastar 2 PM para usar Jogatina no lugar dessa perícia. Só pode fazer isso uma vez para cada perícia a cada cena.",
    ],
    [
      "carteador-jogo-perigoso",
      "Jogo Perigoso",
      {
        all: [
          { trainedSkill: "mysticism" },
          { power: "carteador-as-na-manga" },
        ],
      },
      "Você pode gastar uma ação completa para apostar com uma entidade sobrenatural. Escolha uma magia de 1º círculo (arcana ou divina) e faça um teste de Jogatina (CD 20 + custo em PM da magia). Se passar, até o fim da cena (ou até usar o poder de novo) você pode lançar essa magia (atributo-chave Carisma) e usar seus aprimoramentos como se tivesse os círculos de um bardo do seu nível. Se falhar, perde 2 PM por círculo da magia. A cada dois outros poderes da distinção, pode escolher magias de um círculo acima do 1º.",
    ],
    [
      "carteador-resultado-destinado",
      "Resultado Destinado",
      {
        all: [{ power: "carteador-jogo-perigoso" }, { minLevel: 17 }],
      },
      "Uma vez por cena, você pode pagar 5 PM e escolher uma habilidade de classe de até 5º nível de uma classe que não seja a sua. Você a recebe e a usa como se tivesse 5 níveis nessa classe, até o fim da cena (com Magias, aprende uma única magia e não soma o atributo-chave em seus PM). Seu atributo-chave para ela é Carisma. Não pode escolher a mesma habilidade duas vezes na mesma aventura.",
    ],
    [
      "carteador-seduzir-a-sorte",
      "Seduzir a Sorte",
      { power: "carteador-dado-viciado" },
      "Quando rola um ou mais dados de auxílio, você pode pagar 1 PM para apostar com o mestre. Você rola seus dados de auxílio e soma; o mestre rola em segredo a mesma quantidade do mesmo tipo de dado. Antes de ver o resultado, você adivinha qual total é o maior. Se acertar, recupera os dados de auxílio gastos; se errar, fica frustrado.",
    ],
  ],
};

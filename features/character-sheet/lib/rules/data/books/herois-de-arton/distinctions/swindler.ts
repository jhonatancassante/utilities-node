import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Vigarista (Heróis de Arton, pp. 211–213). Texto parafraseado.
export const swindler: DistinctionSource = {
  id: "swindler",
  name: "Vigarista",
  sourcePage: 211,
  summary:
    "Golpista que vive de enganar com palavras doces, elixires de água com açúcar e relíquias falsas que, às vezes, funcionam de verdade.",
  admission:
    "Não existe organização nem treinamento formal. O candidato precisa aceitar que, por enquanto, é um otário: procura golpistas e aprende seus truques caindo neles (de verdade, não fingindo), até julgar que cruzou a linha para o outro lado. Então aplica um grande golpe, normalmente com várias etapas e muitas pessoas (convencer uma cidade da existência de uma divindade e fugir com as oferendas, vender contas coloridas como joias mágicas etc.). Se tiver sucesso, torna-se vigarista; se não, acha que se tornou um, perde seus “lucros” em outro golpe e precisa recomeçar do zero.",
  mark: {
    id: "squeeze-blood-from-a-stone",
    name: "Tirar Leite de Pedra",
    description:
      "Em qualquer comunidade, você pode usar Enganação para fazer testes de sustento com pequenos golpes (poções falsas, relíquias sagradas de mentira etc.). Leva 1 dia em vez de uma semana e recebe +2 em cidades, +5 em vilas e +10 em aldeias. Se falhar, não pode tentar de novo na mesma comunidade durante um mês; se rolar 1 natural, é desmascarado pela população.",
    effects: {},
  },
  powers: [
    [
      "vigarista-aquele-papinho",
      "Aquele Papinho",
      {
        all: [{ trainedSkill: "deception" }, { power: "aparencia-inofensiva" }],
      },
      "Você recebe +1 em Diplomacia, Enganação e Intuição e na CD de suas habilidades (exceto magias) baseadas em Carisma. Esses bônus aumentam em +1 para cada outro poder da distinção.",
    ],
    [
      "vigarista-calma-la",
      "Calma Lá",
      { power: "vigarista-aquele-papinho" },
      "Você não sofre a penalidade de –10 por fazer um teste de Diplomacia para mudar atitude como ação completa e, quando a primeira rodada de combate se inicia, pode fazer um desses testes antes de todos agirem. Se mudar a atitude de algum inimigo para indiferente ou melhor dessa forma, em vez disso ele fica pasmo por 1 rodada.",
    ],
    [
      "vigarista-efeito-placebo",
      "Efeito Placebo",
      { power: "vigarista-aquele-papinho" },
      "Para cada poder da distinção, escolha uma magia de 1º círculo, arcana ou divina, que possa ser transformada em poção. Você pode gastar uma ação completa e 3 PM para transformar um de seus elixires de água com açúcar em uma poção de uma dessas magias instantaneamente (atributo-chave Carisma). O custo do item é reduzido à metade e você não faz o teste de Ofício (alquimista), mas a poção só dura até o fim da cena.",
    ],
    [
      "vigarista-na-cara-nao",
      "Na Cara Não!",
      {
        all: [
          { power: "vigarista-aquele-papinho" },
          { power: "defensive-roll" },
        ],
      },
      "Quando usa Rolamento Defensivo, você recebe um uso adicional de Aparência Inofensiva nessa cena.",
    ],
    [
      "vigarista-reliquias-sagradas",
      "Relíquias Sagradas",
      {
        all: [
          { power: "vigarista-calma-la" },
          { power: "vigarista-efeito-placebo" },
        ],
      },
      "Você pode enfeitar um item mundano com motivos religiosos para que pareça um acessório mágico menor à sua escolha, gastando 1 hora e 1/100 do preço do acessório. Para usar a “relíquia”, empunhe-a (ou vista-a) e gaste uma ação de movimento e 2 PM para professar seus poderes em voz alta: ela funciona como verdadeira até o fim da cena ou até você ativar outra. Você pode ter até uma relíquia sagrada por poder da distinção.",
    ],
  ],
};

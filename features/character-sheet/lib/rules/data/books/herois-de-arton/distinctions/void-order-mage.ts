import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mago da Ordem do Vazio (Heróis de Arton, pp. 175–177). Texto parafraseado.
export const voidOrderMage: DistinctionSource = {
  id: "void-order-mage",
  name: "Mago da Ordem do Vazio",
  sourcePage: 175,
  summary:
    "Arcanista que conjura com um componente especial só seu e transforma cada magia em uma criação autoral e instável.",
  admission:
    "O candidato deve ser um arcanista experiente e escolher por conta própria um componente especial tão único quanto possível, que não pode ser o mesmo de outro mago do Vazio (se houver outro, recomeça o treinamento autodidata). Então passa a lançar todas as suas magias usando esse componente como catalisador sem benefício algum (que o impede de usar outros), até que o uso se torne natural, redescobrindo o método do zero.",
  mark: {
    id: "special-component",
    name: "Componente Especial",
    description:
      "Para lançar magias arcanas, você precisa gastar um componente especial (material mundano, como retalhos de tecido, queijo ou fios de cabelo, empunhado como componente material). Sem ele, você não consegue lançar suas magias. Quando lança uma magia com ele, a CD para resistir a ela aumenta em +2. Uma vez por dia você reúne um punhado do componente (ou 1d3+1 punhados com um dia inteiro de coleta); um punhado ocupa 1 espaço e basta para 5 magias. A critério do mestre, pode não ser possível encontrá-lo em certos lugares.",
    effects: {},
  },
  powers: [
    [
      "mago-vazio-magia-experimental",
      "Magia Experimental",
      {
        all: [
          { classFeature: "spellcasting" },
          { trainedSkill: "mysticism" },
          { powerCategory: "magic", minimum: 1 },
        ],
      },
      "Quando lança uma magia, você pode fazer um teste de Misticismo (CD 15 + custo em PM da magia) para alterá-la. Se passar, ela recebe um benefício à escolha (dois, com 20 natural): aplicar um poder de aprimoramento que você não possui, pagando o custo adicional em PM; aplicar um poder de aprimoramento que você possui, sem custo adicional; ou reduzir o custo da magia em –1 PM (cumulativo). Se falhar, a magia não tem efeito, mas você paga o custo. Com 1 natural, gera uma explosão arcana de 9m de raio: criaturas e objetos soltos sofrem 2d8 de dano de essência por círculo da magia (Reflexos CD da magia reduz à metade; você não tem direito ao teste).",
    ],
    [
      "mago-vazio-conhecimento-obscuro",
      "Conhecimento Obscuro",
      { power: "mago-vazio-magia-experimental" },
      "Quando vai fazer um teste de perícia, você pode gastar 2 PM para substituí-la por Misticismo (isso permite testes de perícias que exijam treinamento mesmo sem ser treinado nelas). A cada vez que usar este poder de novo na mesma cena, você fica fatigado (cumulativo, mesmo que seja imune).",
    ],
    [
      "mago-vazio-ingrediente-secreto",
      "Ingrediente Secreto",
      { power: "mago-vazio-magia-experimental" },
      "Quando lança uma magia de dano que permita teste de resistência, você pode gastar PM (limitados pelo número de poderes da distinção) para infundi-la com mana bruto. Para cada PM gasto, cada criatura que falhar no teste sofre +2d6 de dano de essência.",
    ],
    [
      "mago-vazio-exercitar-os-musculos-arcanos",
      "Exercitar os Músculos Arcanos",
      { power: "mago-vazio-magia-experimental" },
      "Você pode executar uma rápida série de exercícios mágicos. O custo da sua próxima magia lançada nessa cena diminui em –1 PM (cumulativo). A cada vez que usar este poder de novo na mesma cena, você fica fatigado (cumulativo, mesmo que seja imune).",
    ],
    [
      "mago-vazio-inovacao-particular",
      "Inovação Particular",
      { power: "mago-vazio-magia-experimental" },
      "Quando uma criatura tenta anular ou dissipar suas magias (como contramágica ou Dispersar as Trevas), ela precisa fazer um teste de Vontade (CD da sua magia, +2 para cada poder da distinção). Se falhar, o efeito que usava para isso falha.",
    ],
  ],
};

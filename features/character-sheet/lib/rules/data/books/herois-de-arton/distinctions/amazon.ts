import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Amazona (Heróis de Arton, pp. 112–114). Texto parafraseado.
export const amazon: DistinctionSource = {
  id: "amazon",
  name: "Amazona",
  sourcePage: 112,
  summary:
    "Guerreira nômade das nações amazonas, ginete, caçadora e defensora das oprimidas. Só para mulheres, de qualquer raça.",
  admission:
    "Só mulheres. Quem nasce entre as amazonas passa um período de exílio vivendo entre outros povos e, ao voltar, enfrenta desafios propostos pelas anciãs (corrida a cavalo, combate, tiro ao alvo), relatando o que aprendeu a cada um. Quem nasce fora localiza uma nação amazona, sozinha e com montaria própria, e persegue o grupo até ser aceita; depois cumpre provações sem armas, armadura ou equipamento sofisticado, sem tocar o chão, com no máximo uma ração, acompanhando o grupo. Em ambos os casos, vence uma amazona em um desafio de sua escolha e liberta uma mulher de uma situação de opressão.",
  mark: {
    id: "amazon-armor",
    name: "Armadura das Amazonas",
    description:
      "Se não estiver usando armadura pesada, você recebe +2 na Defesa.",
    effects: {},
  },
  powers: [
    [
      "amazona-predadora",
      "Predadora",
      { trainedSkill: "survival" },
      "Você pode gastar uma ação de movimento e 2 PM para analisar um inimigo em alcance médio. Até o fim da cena, você recebe +1 em testes de perícia e rolagens de dano contra esse inimigo e outras criaturas do mesmo tipo. Para cada outro poder da distinção, você pode gastar +1 PM para aumentar esses bônus em +1.",
    ],
    [
      "amazona-arquearia-montada",
      "Arquearia Montada",
      { power: "amazona-bencao-de-hippion" },
      "Enquanto está montada, você pode aplicar quaisquer bônus em testes de ataque e rolagens de dano fornecidos pela montaria em seus ataques à distância.",
    ],
    [
      "amazona-bencao-de-hippion",
      "Bênção de Hippion",
      {
        all: [{ power: "ginete" }, { power: "amazona-predadora" }],
      },
      "Você recebe um cavalo de guerra parceiro veterano. Caso já possua uma montaria fornecida por outra habilidade, em vez disso essa montaria fornece +2 em sua Destreza. Você e sua montaria possuem um vínculo emocional, sendo sempre capazes de entender um ao outro (não é preciso fazer testes de Adestramento). Caso perca sua montaria, você pode treinar outra com uma semana de trabalho.",
    ],
    [
      "amazona-estilo-da-amazona",
      "Estilo da Amazona",
      {
        all: [{ power: "estilo-de-arremesso" }, { power: "amazona-predadora" }],
      },
      "Uma vez por rodada, quando faz um ataque corpo a corpo, se uma de suas mãos estiver livre ou empunhando um escudo leve, você pode gastar 2 PM para fazer um ataque adicional com uma arma de arremesso com essa mão.",
    ],
    [
      "amazona-nunca-ceder",
      "Nunca Ceder",
      { power: "amazona-estilo-da-amazona" },
      "Quando falha em um teste de resistência contra um efeito de um inimigo, você pode gastar 2 PM para repetir esse teste, com um bônus igual ao total de poderes da distinção que você possui. Você só pode usar este poder uma vez por efeito.",
    ],
    [
      "amazona-rainha-amazona",
      "Rainha Amazona",
      {
        all: [
          { power: "amazona-arquearia-montada" },
          { power: "amazona-nunca-ceder" },
        ],
      },
      "Você recebe +1 em Carisma e, quando usa Predadora, aplica o bônus recebido como RD contra criaturas desse tipo. Pré-requisito não verificado pelo sistema: ter realizado um grande feito ou missão em nome das amazonas.",
    ],
  ],
};

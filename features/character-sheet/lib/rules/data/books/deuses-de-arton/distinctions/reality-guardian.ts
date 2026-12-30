import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Guardião da Realidade (pp. 95–97). Texto parafraseado.
export const realityGuardian: DistinctionSource = {
  id: "reality-guardian",
  name: "Guardião da Realidade",
  sourcePage: 95,
  summary:
    "Campeão que protege toda Arton contra a Tormenta e a Anticriação, sem importar a devoção.",
  admission:
    "O candidato deve estar livre da mácula da Tormenta (nenhum lefou ou tocado pela Tempestade Rubra conseguiu). Precisa vencer um combate significativo contra os lefeu, na linha de frente protegendo os aliados e destruindo com as próprias armas ou mãos o lefeu mais poderoso do grupo. Antes se exigia também a bênção dos vinte deuses; com Aharadak no Panteão, o apoio do vigésimo é substituído por outras provas, como remover a corrupção da Tormenta de um inocente ou eliminar uma célula de culto a Aharadak.",
  mark: {
    id: "reality-shield",
    name: "Escudo da Realidade",
    description:
      "Você recebe +5 em testes de resistência. Contra efeitos da Tormenta (áreas de Tormenta, suas criaturas, lefeu, lefou e devotos e templos de Aharadak), esse bônus aumenta em +1 por poder da distinção.",
    effects: { skillBonuses: { fortitude: 5, reflexes: 5, will: 5 } },
  },
  powers: [
    [
      "guardiao-destruir-anticriacao",
      "Destruir Anticriação",
      { all: [{ trainedSkill: "fight" }, { power: "vontade-de-ferro" }] },
      "Ao atacar corpo a corpo, você pode gastar 2 PM: soma seu Carisma no ataque e +1d8 no dano e, contra criatura da Tormenta, ignora sua imunidade a acertos críticos. Se possui Golpe Divino, em vez disso ele causa dois dados extras de dano e ignora essa imunidade.",
    ],
    [
      "guardiao-detectar-anticriacao",
      "Detectar Anticriação",
      {
        all: [
          { trainedSkill: "perception" },
          { power: "guardiao-destruir-anticriacao" },
        ],
      },
      "Você soma seu Carisma em Intuição e Percepção e fica permanentemente sob o efeito de Detectar Ameaças, com todos os aprimoramentos, mas apenas para efeitos da Tormenta.",
      {
        effects: {
          skillAttributeBonuses: {
            insight: "charisma",
            perception: "charisma",
          },
        },
      },
    ],
    [
      "guardiao-heroi-de-arton",
      "Herói de Arton",
      { power: "guardiao-heroi-dos-reinos" },
      "Uma vez por rodada, você pode gastar 2 PM para transformar um acerto crítico recém sofrido em acerto normal, repetir um teste de resistência recém feito ou reduzir à metade o dano de uma fonte da Tormenta.",
    ],
    [
      "guardiao-heroi-dos-reinos",
      "Herói dos Reinos",
      { power: "guardiao-detectar-anticriacao" },
      "Na primeira rodada de cada combate você recebe PM temporários iguais ao seu Carisma. Uma vez por rodada, ao usar uma habilidade contra um efeito da Tormenta, o custo dela diminui em –1 PM (cumulativo com outras reduções).",
    ],
    [
      "guardiao-heroi-da-realidade",
      "Herói da Realidade",
      { power: "guardiao-heroi-de-arton" },
      "Você projeta uma aura de realidade constante de 9m de raio. Criaturas à sua escolha na aura ficam protegidas dos efeitos de áreas de Tormenta e templos de Aharadak: não ficam frustradas e seus itens mágicos não perdem encantos; o aumento de custo das suas habilidades nesses locais cai em 1. Dano contra criaturas da Tormenta à sua escolha na aura ignora RD igual ao seu Carisma, e elas sofrem penalidade nas rolagens de dano igual ao seu Carisma.",
    ],
  ],
};

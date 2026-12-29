// Infiltrador de Wynlla (Heróis de Arton, pp. 172–174). Texto parafraseado.
import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { sneakAttackAtLeast } from "./helper.ts";

export const wynllaInfiltrator: DistinctionSource = {
  id: "wynlla-infiltrator",
  name: "Infiltrador de Wynlla",
  sourcePage: 172,
  summary:
    "Espião arcano do Reino da Magia, que une magia, furtividade, disfarces e truques sujos.",
  admission:
    "Os infiltradores são treinados exclusivamente em Wynlla, por organizações secretas apadrinhadas por famílias nobres, guildas ou pelo Conselho. Quem não é natural do reino precisa ganhar a confiança de um patrono e, acima de tudo, saber usar magia arcana. O candidato cumpre uma série de missões secretas para o patrono, todas usando magia arcana, e se apresenta em Wynlla. É reconhecido em particular como infiltrador, mas o patrono jamais admitirá o contato.",
  mark: {
    id: "arcane-roguery",
    name: "Ladinagem Mágica",
    description:
      "Você cria um fluxo de energia capaz de manipular pequenos itens próximos. Pode gastar uma ação de movimento para mover um objeto em alcance curto até 9m em qualquer direção (só objetos que poderia manusear com uma mão). Além disso, pode gastar 1 PM para fazer um teste de Ladinagem para abrir fechaduras, ocultar itens, punga ou sabotar em alcance curto.",
    effects: {},
  },
  powers: [
    [
      "infiltrador-trapaca-arcana",
      "Trapaça Arcana",
      {
        all: [
          { trainedSkill: "deception" },
          { trainedSkill: "thievery" },
          { trainedSkill: "mysticism" },
          { classFeature: "spellcasting" },
        ],
      },
      "Você pode lançar magias arcanas de 1º círculo (e de 2º círculo, com pelo menos três poderes da distinção). Começa com duas magias de 1º círculo e, a cada outro poder da distinção, aprende uma magia de qualquer círculo que possa lançar. Pode lançá-las vestindo armaduras leves sem testes de Misticismo. Seu atributo-chave para elas é Inteligência.",
    ],
    [
      "infiltrador-criar-armadilha-magica",
      "Criar Armadilha Mágica",
      { power: "infiltrador-trapaca-arcana" },
      "Você aprende a magia Conjurar Armadilha como uma de suas magias arcanas. Se aprender essa magia novamente, seu custo diminui em –1 PM.",
      { grantedSpells: ["conjurar-armadilha"] },
    ],
    [
      "infiltrador-disfarce-mental",
      "Disfarce Mental",
      {
        all: [
          { power: "infiltrador-trapaca-arcana" },
          { spell: "disfarce-ilusorio" },
        ],
      },
      "Você pode usar Inteligência no lugar de Carisma para Enganação. Quando usa Disfarce Ilusório em si mesmo, pode usar Inteligência no lugar do atributo-chave de uma perícia à sua escolha, adequada ao disfarce, e recebe +5 em testes de resistência contra efeitos mágicos de adivinhação.",
    ],
    [
      "infiltrador-enganar-item-magico",
      "Enganar Item Mágico",
      { power: "infiltrador-trapaca-arcana" },
      "Quando lança uma magia através de um item mágico que só permite aprimoramentos se você conhecer a magia, pode usá-los mesmo sem conhecê-la. Além disso, pode ativar itens mágicos sem cumprir requisitos de raça, classe e devoção.",
    ],
    [
      "infiltrador-magia-traicoeira",
      "Magia Traiçoeira",
      {
        all: [sneakAttackAtLeast(3), { power: "infiltrador-disfarce-mental" }],
      },
      "Aprimoramento (+2 PM): quando lança uma magia de dano em um ou mais alvos desprevenidos, você pode usar seu ataque furtivo com ela em um deles.",
    ],
    [
      "infiltrador-conjuracao-furtiva",
      "Conjuração Furtiva",
      {
        all: [
          { trainedSkill: "stealth" },
          { power: "infiltrador-magia-traicoeira" },
        ],
      },
      "Criaturas desprevenidas sofrem –5 em testes de resistência contra suas habilidades mágicas.",
    ],
  ],
};

import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Arqueiro de Lenórienn (Heróis de Arton, pp. 118–120). Texto parafraseado.
export const lenoriennArcher: DistinctionSource = {
  id: "lenorienn-archer",
  name: "Arqueiro de Lenórienn",
  sourcePage: 118,
  summary:
    "Elite da arquearia élfica que une arco e magia arcana numa única técnica, herdeira dos exércitos de Lenórienn.",
  admission:
    "Atrair um mentor, provando aptidão em arquearia e magia arcana e respeito aos valores élficos (mentores não aceitam goblinoides). Vencer a Provação das Três Setas (atingir um alvo distante três vezes com um arco e duas flechas, sem se mover). Treinar ao menos uma estação em isolamento total, obedecendo ao mentor; qualquer interrupção obriga a recomeçar com outro mentor. Por fim, cumprir um desafio do mentor que sirva ao povo élfico.",
  mark: {
    id: "arcane-bow",
    name: "O Arco Arcano",
    description:
      "Seu arco se transforma em um arco arcano. Além de seus benefícios normais, ele conta como um item esotérico de um tipo a sua escolha e pode receber melhorias e encantos tanto de armas quanto de esotéricos (respeitando os limites normais). Se receber um benefício que se aplique a ambos, escolha a qual dos dois ele será aplicado. Se perder seu arco arcano, você pode transformar outro com um ritual de 1 dia e T$ 100 em componentes.",
    effects: {},
  },
  powers: [
    [
      "arqueiro-energizar-arco",
      "Energizar Arco",
      {
        all: [
          { trainedSkill: "mysticism" },
          { trainedSkill: "aim" },
          { classFeature: "spellcasting" },
          { power: "foco-em-arma" },
        ],
      },
      "Você aprende a magia Arma Mágica e pode lançá-la em seu arco arcano como uma ação de movimento (em vez de uma ação padrão). Se aprender novamente essa magia, seu custo diminui em –1 PM. Pré-requisito não verificado pelo sistema: Foco em Arma com um arco.",
      { grantedSpells: ["arma-magica"] },
    ],
    [
      "arqueiro-chuva-de-flechas",
      "Chuva de Flechas",
      {
        all: [{ power: "arqueiro-energizar-arco" }, { spellCircle: 3 }],
      },
      "Você pode gastar uma ação padrão e 2 PM para multiplicar seu disparo. Faça um ataque à distância com seu arco e compare-o com a Defesa de um número de inimigos a sua escolha, no alcance do arco, limitado por seu atributo-chave para magias arcanas. Então faça uma única rolagem de dano e aplique-a a cada inimigo atingido. Você gasta apenas uma munição. Exige magias arcanas de 3º círculo.",
    ],
    [
      "arqueiro-encantar-flechas",
      "Encantar Flechas",
      {
        all: [
          { trainedSkill: "craft-armorer" },
          { power: "arqueiro-energizar-arco" },
          { spellCircle: 2 },
        ],
      },
      "Você recebe 20 flechas mágicas menores a sua escolha e passa a poder fabricar flechas mágicas menores. Se tiver acesso a magias arcanas de 3º círculo, você pode fabricar flechas mágicas médias e, com magias arcanas de 4º círculo, flechas maiores. Se você disparar todo o pacote de flechas, a energia mística imbuída nelas volta para você e você recupera os PM sacrificados para fabricá-las. Exige magias arcanas de 2º círculo.",
    ],
    [
      "arqueiro-flecha-da-morte",
      "Flecha da Morte",
      { power: "arqueiro-encantar-flechas" },
      "Você pode gastar 1 dia e T$ 100 para criar uma flecha mágica chamada flecha da morte. Ela causa 1 dado extra de dano, fornece +2 na margem de ameaça e, se for usada em conjunto com Flecha de Toque ou Flecha Explosiva, aumenta a CD para resistir às magias em +2. Para cada dois outros poderes da distinção que você possui, esses bônus, e a quantidade de dados extras de dano, aumentam em +1. Você pode ter um máximo de flechas da morte igual ao total de poderes da distinção que possui (se criar uma além do limite, a mais antiga perde o poder). Pré-requisito não verificado pelo sistema: ter feito um acerto crítico com um arco em uma criatura de cada tipo (Tormenta20, p. 284).",
    ],
    [
      "arqueiro-flecha-de-toque",
      "Flecha de Toque",
      { power: "arqueiro-energizar-arco" },
      "Quando lança uma magia que permite fazer um ataque corpo a corpo como parte de sua execução (como Infligir Ferimentos ou Toque Chocante aprimoradas), você pode substituir esse ataque por um ataque à distância com seu arco arcano.",
    ],
    [
      "arqueiro-flecha-explosiva",
      "Flecha Explosiva",
      { power: "arqueiro-flecha-de-toque" },
      "Aprimoramento (+2 PM) para suas magias de área: como parte da execução da magia, você faz um ataque à distância com seu arco arcano contra uma criatura ou objeto. Se acertar, causa o dano do ataque e o efeito da magia (o centro desse efeito é o alvo atingido).",
    ],
    [
      "arqueiro-flecha-fantasma",
      "Flecha Fantasma",
      {
        all: [{ power: "arqueiro-energizar-arco" }, { spell: "forma-eterea" }],
      },
      "Quando faz um ataque com arco, você pode gastar 2 PM para transformar sua flecha em uma munição etérea. Uma flecha etérea fornece +5 no teste de ataque e ignora cobertura leve e 20 pontos da redução de dano do alvo.",
    ],
  ],
};

import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Tibarita (pp. 136–138). Texto parafraseado.
// Tibar é um Deus Menor, que o catálogo de divindades não modela: a exigência
// de ser devoto dele fica na admissão e no texto dos poderes.
export const tibarite: DistinctionSource = {
  id: "tibarite",
  name: "Tibarita",
  sourcePage: 136,
  summary:
    "Devoto de Tibar para quem gastar dinheiro é um ato de fé e o motivo de sua existência.",
  admission:
    "Apenas devotos de Tibar, o Deus Menor do Comércio, podem tentar. O candidato precisa encontrar um tibarita que o eduque ou ler sobre o caminho em um texto sagrado. Depois, passa três meses gastando absolutamente tudo o que ganha: nenhum tibar, barra de ouro ou objeto de escambo pode ficar com ele por mais de um dia, e ele não pode doar nada, só pagar por bens e serviços. Ao fim, não pode ter nada novo de utilidade em combate ou aventura (melhorias, armaduras, barcos, trajes úteis em investigações); o gasto deve ser inútil, só pelo prazer. Nesse período deve ter uma experiência extravagante (como visitar o reino de um deus), adquirir uma obra de arte de mestre e provar uma comida ou bebida única, tudo pago com dinheiro, não conquistado com façanhas.",
  mark: {
    id: "monetary-power",
    name: "Poder Monetário",
    description:
      "Quando usa uma habilidade com custo em PM, você pode consumir tibares de ouro (limitado pelo seu Carisma): cada TO paga 1 PM do custo. Você pode consumir TO por dia igual ao seu nível. Se já possuir essa habilidade, o limite diário aumenta em +5.",
    effects: {},
  },
  powers: [
    [
      "tibarita-o-preco-do-sucesso",
      "O Preço do Sucesso",
      { attribute: "charisma", minimum: 3 },
      "Ao fazer um teste de perícia, você pode comprar um resultado em vez de rolar o dado, gastando T$ 100 por número desejado (um 18 custa T$ 1.800). O resultado comprado não é um sucesso automático (deve superar a CD etc.). Exige ser devoto de Tibar.",
    ],
    [
      "tibarita-faro-para-tesouro",
      "Faro para Tesouro",
      { power: "tibarita-o-preco-do-sucesso" },
      "Sempre que é feita uma rolagem para determinar a chance de você ganhar dinheiro e/ou a quantidade obtida (incluindo recompensas aleatórias e rolagens de tesouro), você rola duas vezes e escolhe um dos resultados.",
    ],
    [
      "tibarita-gostei-vou-comprar",
      "Gostei, Vou Comprar!",
      { power: "tibarita-o-preco-do-sucesso" },
      "Quando uma criatura em alcance curto usa uma habilidade de classe que você veja, você pode gastar 6 PM para “comprá-la”: até o fim da cena, você a usa como habilidade de raça (usando Carisma onde houver atributo). Comprar outra faz perder a anterior. Habilidades de ameaças com nome igual ao de habilidades de classe e magias também podem ser compradas. Exige ter gasto ao menos T$ 100.000 na carreira.",
    ],
    [
      "tibarita-revirar-os-bolsos",
      "Revirar os Bolsos",
      { power: "tibarita-o-preco-do-sucesso" },
      "A cada cena, o primeiro tibar de ouro que você consumir para pagar um custo em PM paga 1d4 PM desse custo.",
    ],
    [
      "tibarita-saude-comprada",
      "Saúde Comprada",
      { power: "tibarita-o-preco-do-sucesso" },
      "Com ação completa e uma quantidade de tibares de ouro (limitada pelo Carisma), você “compra” saúde para uma criatura adjacente. Para cada TO gasto, ela recupera 3d8 PV ou perde uma condição entre abalado, alquebrado, apavorado, atordoado, cego, confuso, enfeitiçado, esmorecido, exausto, fatigado, frustrado, pasmo e surdo.",
    ],
  ],
};

import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Caçador de Cabeças (Heróis de Arton, pp. 124–126). Texto parafraseado.
export const headhunter: DistinctionSource = {
  id: "headhunter",
  name: "Caçador de Cabeças",
  sourcePage: 124,
  summary:
    "Assassino furtivo e caçador de Lamnor, mestre em surgir ao lado da presa e em usar itens alquímicos. Exclusivo dos duyshidakk.",
  admission:
    "Só duyshidakk. Encontre um mestre caçador de cabeças e se isole por longo tempo em treinamento. Quando se julgar pronto, escolha enfrentar três testes: fabricar um item enganoso, passar um dia inteiro furtivo em local vigiado e assassinar um alvo indicado pelo mestre. Não há segundas chances: falhar ou adiar os testes indefinidamente descarta o discípulo.",
  mark: {
    id: "terror-of-lamnor",
    name: "Terror de Lamnor",
    description:
      "Você recebe +2 em Furtividade e +2 na margem de ameaça de ataques contra criaturas desprevenidas.",
    effects: { skillBonuses: { stealth: 2 } },
  },
  powers: [
    [
      "cacador-cabecas-predador-alfa",
      "Predador Alfa",
      {
        all: [
          { trainedSkill: "stealth" },
          { power: "lobo-solitario" },
          { specialGroup: "duyshidakk" },
        ],
      },
      "Uma vez por rodada, você pode gastar uma ação de movimento e 2 PM para fazer um teste de Furtividade oposto à Percepção de uma criatura em alcance curto. Se vencer, você “surge” adjacente ao alvo e é considerado invisível contra ele até o início do seu próximo turno. Exige liberdade de movimentos: não funciona com armadura pesada ou na condição imóvel.",
    ],
    [
      "cacador-cabecas-arsenal-do-cacador",
      "Arsenal do Caçador",
      {
        all: [
          { power: "cacador-cabecas-predador-alfa" },
          { power: "saque-rapido" },
        ],
      },
      "Você soma sua Sabedoria na CD e nas rolagens de dano (ou perda de vida) dos preparados alquímicos e venenos que usa, e o alcance em que os arremessa aumenta em uma categoria. Itens que exigem ação de movimento para serem preparados (acender o pavio, aplicar veneno) passam a exigir ação livre.",
    ],
    [
      "cacador-cabecas-camuflagem-do-cacador",
      "Camuflagem do Caçador",
      {
        all: [
          { power: "camouflage" },
          { power: "cacador-cabecas-predador-alfa" },
        ],
      },
      "Quando você está sob camuflagem, seus inimigos aplicam a chance de erro por camuflagem a qualquer efeito contra você (não apenas ataques).",
    ],
    [
      "cacador-cabecas-exterminar-presa",
      "Exterminar Presa",
      {
        all: [{ power: "stalk" }, { power: "cacador-cabecas-predador-alfa" }],
      },
      "Quando usa Marca da Presa, para cada poder da distinção você recebe 1 PM temporário que só pode ser usado contra a criatura marcada. Se fizer um acerto crítico contra ela, o dano adicional de Marca da Presa também é multiplicado.",
    ],
    [
      "cacador-cabecas-sentidos-de-cacada",
      "Sentidos de Caçada",
      {
        all: [
          { power: "cacador-cabecas-predador-alfa" },
          { power: "sentidos-agucados" },
        ],
      },
      "Você enxerga perfeitamente no escuro, incluindo escuridão mágica, e ignora camuflagem por fumaça ou névoa.",
    ],
  ],
};

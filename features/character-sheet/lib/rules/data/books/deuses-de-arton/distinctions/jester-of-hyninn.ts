import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Bufão de Hyninn (pp. 70–72). Texto parafraseado.
export const jesterOfHyninn: DistinctionSource = {
  id: "jester-of-hyninn",
  name: "Bufão de Hyninn",
  sourcePage: 70,
  summary:
    "O bobo da corte que zomba do poder e transforma a tragédia em piada, a serviço do Deus da Trapaça.",
  admission:
    "Ser devoto de Hyninn e ter servido como bobo da corte de um senhor específico (pelo menos um mês). Depois, pregar três “peças” em vítimas inteligentes diferentes, cada uma mais grave que a anterior (ferimento ou prejuízo sério; perda irremediável; morte), fazendo alguém rir em todas. Não há ordem que treine bufões: cada um segue o caminho sozinho.",
  mark: {
    id: "jester-hat",
    name: "Chapéu do Bobo",
    description:
      "Você recebe um gorro com guizos, item de vestuário que não ocupa espaço nem conta no limite de itens vestidos. Ele permite usar Músicas de Bardo sem empunhar instrumento, dá +2 em Atuação e Enganação e impõe –2 em Diplomacia e Intimidação. Só funciona com você.",
    effects: {
      skillBonuses: {
        performance: 2,
        deception: 2,
        diplomacy: -2,
        intimidation: -2,
      },
    },
  },
  powers: [
    [
      "bobo-arremedar",
      "Arremedar",
      { power: "bobo-cabriolas" },
      "Uma vez por rodada, quando uma criatura em alcance curto que você veja faz um teste de perícia, você a imita de forma ridícula: faz um teste de Atuação para ajudar, mas em vez de bônus impõe uma penalidade ao teste dela.",
    ],
    [
      "bobo-cabriolas",
      "Cabriolas de Bobo",
      {
        all: [
          { deity: "hyninn" },
          { trainedSkill: "acrobatics" },
          { trainedSkill: "performance" },
        ],
      },
      "Escolha duas cabriolas (Música de Bardo, seguem suas regras); a escolha não muda, e a cada outro poder da distinção você aprende uma nova. Opções: Deboche Mágico (a próxima habilidade mágica da criatura precisa de Vontade contra seu Atuação, senão falha); Humor Macabro (e em Massa: quando você ou aliado causa dano ao alvo, outra criatura ataca em reação); Imitação Irritante (Atuação oposto a Vontade: –5 nas perícias já usadas); Passo Hilariante (e em Massa: pasma e vulnerável); Pirueta Desajeitada (enredados e caídos); Rir da Desgraça Alheia (–1 cumulativo em falhas, limitado pelos poderes da distinção).",
    ],
    [
      "bobo-piada-mortal",
      "Piada Mortal",
      {
        all: [{ power: "bobo-cabriolas" }, { power: "music-frightening-song" }],
      },
      "Com ação completa e 6 PM, você conta uma piada hilária: Atuação oposto à Vontade de uma criatura inteligente em alcance curto. Se vencer, ela gasta a próxima ação padrão atacando a si mesma da forma mais eficiente. Uma vez por cena por criatura. Mental.",
    ],
    [
      "bobo-quem-ri-por-ultimo",
      "Quem Ri Por Último…",
      { power: "bobo-cabriolas" },
      "Enquanto for o último na ordem de iniciativa, você recebe +1 em testes de perícia e na CD de suas habilidades contra criaturas que já agiram na rodada; o bônus aumenta em +1 para cada dois outros poderes da distinção.",
    ],
    [
      "bobo-rir-de-tudo",
      "Rir de Tudo",
      { power: "bobo-arremedar" },
      "Uma vez por cena, ao fazer um teste de resistência contra habilidade inimiga, você pode gastar 3 PM para usar Atuação no lugar da perícia. Se passar, reverte o efeito: dano e perda de vida viram PV temporários e penalidades numéricas viram bônus equivalentes até o fim da cena.",
    ],
  ],
};

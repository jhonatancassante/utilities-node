import type { FeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.ts";

const tame = (dice: string) => ({
  name: `Domar Criatura (${dice})`,
  description: `Com uma ação de movimento e 1 PM, faça um teste de Adestramento oposto ao teste de Vontade de uma criatura não inteligente em alcance curto. Se vencer, causa ${dice} de dano psíquico não letal; se perder, causa metade. Se a criatura for reduzida a 0 PV ou menos, ela se rende em vez de cair inconsciente. A cada quatro níveis, você pode gastar +1 PM para aumentar o dano em +2d8.`,
});

const bestFriend = (tricks: number) => ({
  name: `Melhor Amigo (${tricks} truques)`,
  description: `Seu melhor amigo é um parceiro iniciante com ficha completa (Heróis de Arton, p. 20). Ele tem ${tricks} truques; você recebe um novo truque a cada três níveis. Se ele morrer, você fica atordoado por 1d4 rodadas e pode treinar um novo com um mês de trabalho.`,
});

export const heroesOfArtonClassFeatureDescriptions: FeatureDescriptions = {
  "trainer-direct": {
    name: "Direcionar",
    description:
      "Se o seu melhor amigo estiver em alcance curto e fizer um teste de perícia, você pode gastar 2 PM para somar seu Carisma no teste dele.",
  },
  "best-friend-2": bestFriend(2),
  "best-friend-3": bestFriend(3),
  "best-friend-4": bestFriend(4),
  "best-friend-5": bestFriend(5),
  "best-friend-6": bestFriend(6),
  "best-friend-7": bestFriend(7),
  "best-friend-8": bestFriend(8),
  "tame-creature-2d8": tame("2d8"),
  "tame-creature-4d8": tame("4d8"),
  "tame-creature-6d8": tame("6d8"),
  "tame-creature-8d8": tame("8d8"),
  "tame-creature-10d8": tame("10d8"),
  "tame-creature-scene": {
    name: "Domar Criatura (cena)",
    description:
      "Quando rende uma criatura com ND igual ou menor que seu nível, você pode gastar PM igual ao ND dela. Se fizer isso, ela recupera todos os PV perdidos por esta habilidade e, até o fim da cena, você controla as ações dela (ela age durante o seu turno, mas possui as próprias ações).",
  },
  "tame-creature-day": {
    name: "Domar Criatura (dia)",
    description:
      "Se o ND da criatura for igual ou menor que seu nível –3, ela fica com você até o fim do dia. Enquanto estiver sendo controlada, a criatura conta em seu limite de parceiros. Criaturas com habilidades que não gastam PM e não têm limite de uso podem usá-las apenas uma vez por dia; criaturas indomáveis (a critério do mestre) são imunes, e você recupera os PM gastos.",
  },
  "specialized-training": {
    name: "Treino Especializado",
    description:
      "No 5º nível, escolha entre Conquistar pelos Números (um segundo melhor amigo e a possibilidade de agir com ambos) e Treino Intensivo (+4 PV por nível, redução de dano e truques adicionais para seu melhor amigo).",
  },
  "combat-synchrony": {
    name: "Sincronia de Combate",
    description:
      "Uma vez por rodada, quando seu melhor amigo acerta um ataque usando a ação agredir, você pode gastar 2 PM para fazer um ataque contra o mesmo alvo.",
  },
  "perfect-synchrony": {
    name: "Sincronia Perfeita",
    description:
      "Você pode gastar uma ação de movimento e 6 PM para entrar em um estado de sincronia perfeita com um dos seus melhores amigos. Até o fim da cena, o tamanho dele aumenta em uma categoria. Além disso, uma vez por rodada, quando usa uma ação padrão consigo mesmo, você recebe uma ação padrão extra para usar com ele.",
  },
};

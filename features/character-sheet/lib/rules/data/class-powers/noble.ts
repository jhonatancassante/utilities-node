import type { ClassPowerEntry } from "./index.ts";

export const noblePowers: ClassPowerEntry[] = [
  {
    id: "privileged-education",
    name: "Educação Privilegiada",
    requirements: [],
    effect: { trainedSkillChoices: 2, skillList: "noble" },
    effectDescription:
      "Você se torna treinado em duas perícias de nobre à sua escolha.",
  },
  {
    id: "strategist",
    name: "Estrategista",
    requirements: ["attribute:intelligence:1", "trained:war"],
    effect: {
      actionType: "standard",
      manaCostPerAlly: 1,
      allyLimit: "charisma",
      range: "short",
      grantsMovementActionNextTurn: true,
    },
    effectDescription:
      "Você pode direcionar aliados em alcance curto: gaste uma ação padrão e 1 PM por aliado (limitado pelo seu Carisma). No próximo turno de cada um, ele ganha uma ação de movimento.",
  },
  {
    id: "shining-armor",
    name: "Armadura Brilhante",
    requirements: ["class-level:8"],
    effect: {
      defenseBonusAttribute: "charisma",
      requiresHeavyArmor: true,
      forbidsDexterity: true,
    },
    effectDescription:
      "Você pode usar seu Carisma na Defesa ao usar armadura pesada; se fizer isso, não pode somar Destreza, mesmo que outros efeitos permitam.",
  },
  {
    id: "favor",
    name: "Favor",
    requirements: [],
    effect: {
      manaCost: 5,
      duration: "1 hour or more",
      failureLockout: "1 week",
    },
    effectDescription:
      "Você usa sua influência para pedir favores a pessoas poderosas: gasta 5 PM e uma hora (ou mais, a critério do mestre) de conversa, e funciona como o uso persuasão de Diplomacia, mas permite pedidos mais caros, difíceis ou perigosos (convite para uma festa, carona de barco, acesso a planos militares). Se falhar, não pode pedir o mesmo favor por pelo menos uma semana.",
  },
  {
    id: "attribute-increase",
    name: "Aumento de Atributo",
    requirements: [],
    repeatable: true,
    effect: { attributeBonus: 1, limit: "once-per-tier" },
    effectDescription:
      "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
  },
  {
    id: "feudal-authority",
    name: "Autoridade Feudal",
    requirements: ["class-level:6"],
    effect: {
      duration: "1 hour",
      manaCost: 2,
      partner: "beginner",
      untilEndOfAdventure: true,
    },
    effectDescription:
      "Com uma hora de trabalho e 2 PM, você conclama o povo a ajudá-lo (qualquer pessoa sem título de nobreza ou posição numa igreja reconhecida). Em termos de jogo, são um parceiro iniciante de um tipo à sua escolha (aprovado pelo mestre) até o fim da aventura. Só funciona onde sua posição tenha influência, a critério do mestre.",
  },
  {
    id: "general",
    name: "General",
    requirements: ["power:strategist", "class-level:12"],
    effect: {
      temporaryManaDice: "1d4",
      appliesTo: "strategist-targets",
      expiresAtEndOfAllyTurn: true,
    },
    effectDescription:
      "Quando você usa Estrategista, os aliados direcionados recebem 1d4 PM temporários, que duram até o fim do turno do aliado e não podem ser usados em efeitos que concedam PM.",
  },
  {
    id: "tyrant-shout",
    name: "Grito Tirânico",
    requirements: ["class-level:8"],
    effect: {
      sharpWordsActionType: "full",
      sharpWordsDie: "d8",
      area: "all enemies in short range",
    },
    effectDescription:
      "Você pode usar Palavras Afiadas como ação completa em vez de padrão. Se fizer isso, os dados de dano passam a d8 e você atinge todos os inimigos em alcance curto.",
  },
  {
    id: "powerful-voice",
    name: "Voz Poderosa",
    requirements: [],
    effect: {
      skillBonus: { diplomacy: 2, intimidation: 2 },
      shortRangeBecomesMedium: true,
    },
    effectDescription:
      "Você recebe +2 em Diplomacia e Intimidação, e suas habilidades de nobre de alcance curto passam para alcance médio.",
  },
  {
    id: "inspire-confidence",
    name: "Inspirar Confiança",
    requirements: [],
    effect: { manaCost: 2, range: "short", allyReroll: true },
    effectDescription:
      "Quando um aliado em alcance curto faz um teste, você pode gastar 2 PM para que ele o role novamente.",
  },
  {
    id: "inspire-glory",
    name: "Inspirar Glória",
    requirements: ["power:inspire-confidence", "class-level:8"],
    effect: {
      manaCost: 5,
      oncePerRound: true,
      oncePerScenePerAlly: true,
      range: "short",
      extraStandardActionNextTurn: true,
    },
    effectDescription:
      "Uma vez por rodada, você pode gastar 5 PM para que um aliado em alcance curto ganhe uma ação padrão adicional no próximo turno dele. Só pode usar uma vez por cena em cada aliado.",
  },
  {
    id: "court-game",
    name: "Jogo da Corte",
    requirements: [],
    effect: { manaCost: 1, rerollSkills: ["diplomacy", "insight", "nobility"] },
    effectDescription:
      "Ao fazer teste de Diplomacia, Intuição ou Nobreza, você pode gastar 1 PM para rolá-lo novamente.",
  },
  {
    id: "lead-by-example",
    name: "Liderar pelo Exemplo",
    requirements: ["class-level:6"],
    effect: {
      manaCost: 2,
      duration: "until start of your next turn",
      range: "short",
      sharesSkillResults: true,
    },
    effectDescription:
      "Você gasta 2 PM para servir de inspiração. Até o início do seu próximo turno, sempre que passar em um teste de perícia, aliados em alcance curto que fizerem teste da mesma perícia podem usar o seu resultado em vez de rolar.",
  },
  {
    id: "golden-tongue",
    name: "Língua de Ouro",
    requirements: ["power:silver-tongue", "class-level:8"],
    effect: {
      actionType: "standard",
      manaCost: 4,
      spellLike: "charm",
      enhancements: ["suggest-action", "all-creatures-in-range"],
      saveDCAttribute: "charisma",
      notMagical: true,
    },
    effectDescription:
      "Com uma ação padrão e 4 PM, você gera o efeito da magia Enfeitiçar com os aprimoramentos de sugerir ação e de afetar todas as criaturas no alcance (CD Car). Não é habilidade mágica: vem da sua capacidade de influenciar pessoas.",
  },
  {
    id: "silver-tongue",
    name: "Língua de Prata",
    requirements: [],
    effect: { manaCost: 2, charismaSkillBonus: "half-level" },
    effectDescription:
      "Ao fazer um teste de perícia baseada em Carisma, você pode gastar 2 PM para receber bônus no teste igual à metade do seu nível.",
  },
  {
    id: "quick-tongue",
    name: "Língua Rápida",
    requirements: [],
    effect: { fullActionDiplomacyPenalty: -5 },
    effectDescription:
      "Ao fazer teste de Diplomacia para mudar atitude como ação completa, você sofre –5 em vez de –10.",
  },
  {
    id: "majestic-presence",
    name: "Presença Majestosa",
    requirements: ["class-level:16"],
    effect: {
      aristocraticPresenceAffectsAnyCreatureWithIntelligence: true,
      repeatableOnSameCreaturePerScene: true,
    },
    effectDescription:
      "Sua Presença Aristocrática passa a funcionar contra qualquer criatura com valor de Inteligência (até animais, mas não criaturas sem Int) e você pode usá-la mais de uma vez contra a mesma criatura na mesma cena.",
  },
  {
    id: "noble-title",
    name: "Título",
    requirements: ["power:feudal-authority", "class-level:10"],
    effect: { incomePerLevel: "20 TO", alternative: "veteran partner" },
    effectDescription:
      "Você adquire um título de nobreza; os benefícios exatos são definidos com o mestre. Como regra geral, no início de cada aventura recebe 20 TO por nível de nobre (impostos) ou a ajuda de um parceiro veterano (um membro da sua corte).",
  },
];

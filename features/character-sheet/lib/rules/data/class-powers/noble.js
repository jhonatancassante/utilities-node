export const noblePowers = [
  {
    id: "privileged-education",
    name: "Educação Privilegiada",
    requirements: [],
    effect: { trainedSkill: true },
    effectDescription:
      "Recebe treinamento adicional em uma perícia ligada à sua educação nobre.",
  },
  {
    id: "strategist",
    name: "Estrategista",
    requirements: ["attribute:intelligence:1", "trained:war"],
    effect: { allyExtraMovementAction: true },
    effectDescription:
      "Coordena um aliado para que ele realize uma ação de movimento adicional no próximo turno.",
  },
  {
    id: "shining-armor",
    name: "Armadura Brilhante",
    requirements: ["class-level:8"],
    effect: { charismaReplacesDexterityInDefenseWithArmor: true },
    effectDescription:
      "Permite usar Carisma no lugar de Destreza na Defesa enquanto usa armadura.",
  },
  {
    id: "favor",
    name: "Favor",
    requirements: [],
    effect: { manaCost: 5, socialRequest: true },
    effectDescription:
      "Usa influência para pedir favores a pessoas poderosas, com custo e dificuldade definidos pelo mestre.",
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
      action: "one-hour",
      manaCost: 2,
      recruitsBeginnerPartners: true,
    },
    effectDescription:
      "Conclama pessoas comuns a ajudá-lo como parceiros iniciantes até o fim da aventura.",
  },
  {
    id: "general",
    name: "General",
    requirements: ["power:strategist", "class-level:12"],
    effect: { strategistAffectsMultipleAllies: true },
    effectDescription:
      "Amplia os benefícios de Estrategista para coordenar vários aliados.",
  },
  {
    id: "tyrant-shout",
    name: "Grito Tirânico",
    requirements: ["class-level:8"],
    effect: {
      action: "standard",
      manaCost: 2,
      area: "short",
      intimidationAffectsAllEnemies: true,
    },
    effectDescription:
      "Usa uma ordem intimidadora para afetar todos os inimigos em alcance curto.",
  },
  {
    id: "powerful-voice",
    name: "Voz Poderosa",
    requirements: [],
    effect: { diplomacyAndIntimidationBonus: 2, nobleAbilityRange: "medium" },
    effectDescription:
      "Recebe +2 em Diplomacia e Intimidação e aumenta o alcance curto de suas habilidades de nobre para médio.",
  },
  {
    id: "inspire-confidence",
    name: "Inspirar Confiança",
    requirements: [],
    effect: { allySkillBonus: true },
    effectDescription:
      "Sua presença melhora o desempenho dos aliados em testes de perícia.",
  },
  {
    id: "inspire-glory",
    name: "Inspirar Glória",
    requirements: ["power:inspire-confidence", "class-level:8"],
    effect: { allyCombatBonus: true },
    effectDescription:
      "Aprimora a inspiração para beneficiar os aliados em combate.",
  },
  {
    id: "court-game",
    name: "Jogo da Corte",
    requirements: [],
    effect: { manaCost: 1, rerollInsightOrNobility: true },
    effectDescription:
      "Gasta 1 PM para rolar novamente um teste de Intuição ou Nobreza.",
  },
  {
    id: "lead-by-example",
    name: "Liderar pelo Exemplo",
    requirements: ["class-level:6"],
    effect: { manaCost: 2, alliesRepeatSuccessfulSkillCheck: true },
    effectDescription:
      "Quando passa em um teste de perícia, gasta 2 PM para permitir que aliados repitam o mesmo teste.",
  },
  {
    id: "golden-tongue",
    name: "Língua de Ouro",
    requirements: ["power:silver-tongue", "class-level:8"],
    effect: {
      action: "standard",
      manaCost: 4,
      charmEffect: "enfeitiçar",
      enhancements: ["sugerir-acao", "afetar-todas-as-criaturas-no-alcance"],
      save: "will",
      difficultyClass: "charisma",
      isMagical: false,
    },
    effectDescription:
      "Gasta uma ação padrão e 4 PM para reproduzir Enfeitiçar com os aprimoramentos de sugerir ação e afetar todas as criaturas no alcance (CD Car); não é uma habilidade mágica.",
  },
  {
    id: "silver-tongue",
    name: "Língua de Prata",
    requirements: [],
    effect: { skillCheckBonus: true },
    effectDescription: "Aprimora testes sociais com sua eloquência.",
  },
  {
    id: "quick-tongue",
    name: "Língua Rápida",
    requirements: [],
    effect: { diplomacyActionReduction: true },
    effectDescription:
      "Permite realizar determinadas interações sociais com maior rapidez.",
  },
  {
    id: "majestic-presence",
    name: "Presença Majestosa",
    requirements: ["class-level:16"],
    effect: { hostileActionWillSave: true, saveAttribute: "charisma" },
    effectDescription:
      "Sua presença intimida criaturas inteligentes que tentem agir hostilmente contra você.",
  },
  {
    id: "noble-title",
    name: "Título",
    requirements: ["power:feudal-authority", "class-level:10"],
    effect: {
      nobleTitle: true,
      requiresLandsOrServiceToNoble: true,
    },
    effectDescription:
      "Adquire um título de nobreza. No início de cada aventura, recebe 20 TO por nível de nobre ou a ajuda de um parceiro veterano. Exige ter conquistado terras ou realizado um serviço para um nobre que possa se tornar seu suserano.",
  },
];

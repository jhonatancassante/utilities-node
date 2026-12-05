export const roguePowers = [
  {
    id: "underworld-contacts",
    name: "Contatos no Submundo",
    requirements: [],
    effect: { criminalContactInCommunity: true },
    effectDescription:
      "Encontra contatos e informações no submundo quando chega a uma comunidade.",
  },
  {
    id: "ambush",
    name: "Emboscar",
    requirements: ["trained:stealth"],
    effect: { firstRoundOnly: true, manaCost: 2, extraStandardAction: 1 },
    effectDescription:
      "Na primeira rodada do combate, gasta 2 PM para realizar uma ação padrão adicional.",
  },
  {
    id: "assassinate",
    name: "Assassinar",
    requirements: ["class-level:5"],
    effect: { attackAgainstUnawareTarget: true, extraDamage: true },
    effectDescription:
      "Aprimora o ataque furtivo contra um alvo que ainda não percebeu sua presença.",
  },
  {
    id: "escapist",
    name: "Escapista",
    requirements: [],
    effect: { acrobaticsBonus: 5, escapeManeuversBonus: 5 },
    effectDescription:
      "Recebe +5 em testes para escapar de amarras, agarrões e situações semelhantes.",
  },
  {
    id: "formidable-escape",
    name: "Fuga Formidável",
    requirements: ["attribute:intelligence:1"],
    effect: {
      action: "full",
      manaCost: 1,
      movementBonus: 3,
      acrobaticsBonus: 5,
      athleticsBonus: 5,
      ignoresDifficultTerrainMovementPenalty: true,
      duration: "scene",
      restrictedToEscapeActions: true,
      mayAttackOnlyToClearEscapePath: true,
      mayAidOnlyAlliesEscaping: true,
    },
    effectDescription:
      "Após analisar o local com uma ação completa e 1 PM, recebe +3m de deslocamento, +5 em Acrobacia e Atletismo e ignora penalidades de terreno difícil até o fim da cena. Os benefícios cessam se fizer ações sem relação direta com fugir; pode atacar apenas quem bloqueia sua fuga e ajudar aliados que também estejam fugindo.",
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
    id: "tomb-raider",
    name: "Saqueador de Tumbas",
    requirements: [],
    effect: {
      investigationAndThieveryBonus: 5,
      trapAndMechanismResistance: true,
    },
    effectDescription:
      "Recebe +5 para localizar e desarmar armadilhas e lidar com mecanismos de tumbas.",
  },
  {
    id: "thief",
    name: "Gatuno",
    requirements: [],
    effect: { athleticsBonus: 2, climbingMobility: true },
    effectDescription:
      "Recebe +2 em Atletismo e melhora sua mobilidade em escaladas e deslocamentos difíceis.",
  },
  {
    id: "shadow",
    name: "Sombra",
    requirements: ["trained:stealth"],
    effect: { stealthBonus: 2, stealthPenaltyForActionsReduced: true },
    effectDescription:
      "Recebe +2 em Furtividade e reduz penalidades por realizar ações chamativas enquanto furtivo.",
  },
  {
    id: "arcane-thief",
    name: "Ladrão Arcano",
    requirements: ["power:mana-theft", "class-level:13"],
    effect: {
      stealSpellOnSneakAttack: true,
      spellcastingAttribute: "intelligence",
    },
    effectDescription:
      "Ao causar dano com ataque furtivo contra conjurador, rouba uma magia e pode lançá-la até o fim da cena.",
  },
  {
    id: "magic-trick",
    name: "Truque Mágico",
    requirements: ["attribute:intelligence:1"],
    repeatable: true,
    effect: {
      learnOneSpell: { circles: [1, 2] },
      spellcastingAttribute: "intelligence",
    },
    effectDescription:
      "Aprende uma magia de 1º ou 2º círculo; pode ser escolhido para magias diferentes.",
  },
  {
    id: "rogue-speed",
    name: "Velocidade Ladina",
    requirements: ["attribute:dexterity:2", "trained:initiative"],
    effect: { oncePerRound: true, manaCost: 2, extraMovementAction: 1 },
    effectDescription:
      "Uma vez por rodada, gasta 2 PM para realizar uma ação de movimento adicional.",
  },
  {
    id: "hand-over-mouth",
    name: "Mão na Boca",
    requirements: ["trained:fight"],
    effect: { grappleBonus: 2, sneakAttackCanSilenceTarget: true },
    effectDescription:
      "Recebe +2 em agarrar e pode silenciar uma criatura ao acertá-la com ataque furtivo e agarrá-la.",
  },
  {
    id: "persistent-poison",
    name: "Veneno Persistente",
    requirements: ["power:potent-poison", "class-level:8"],
    effect: { poisonDurationOrRepeat: true },
    effectDescription:
      "Aumenta a persistência dos venenos aplicados aos ataques.",
  },
  {
    id: "quick-hands",
    name: "Mãos Rápidas",
    requirements: ["attribute:dexterity:2", "trained:thievery"],
    effect: {
      oncePerRound: true,
      manaCost: 1,
      thieveryActionAsFree: true,
      eligibleActions: ["open-lock", "hide-item", "pickpocket", "sabotage"],
    },
    effectDescription:
      "Uma vez por rodada, ao abrir fechaduras, ocultar item, fazer punga ou sabotar com Ladinagem, pode gastar 1 PM para realizar a ação como livre.",
  },
  {
    id: "potent-poison",
    name: "Veneno Potente",
    requirements: ["trained:craft-alchemist"],
    effect: { poisonSaveDcBonus: 5 },
    effectDescription: "Aumenta em +5 a CD dos venenos que utiliza.",
  },
  {
    id: "criminal-mind",
    name: "Mente Criminosa",
    requirements: ["attribute:intelligence:1"],
    effect: { intelligenceToSkills: ["thievery", "stealth"] },
    effectDescription:
      "Soma Inteligência aos testes de Ladinagem e Furtividade.",
  },
  {
    id: "opportunism",
    name: "Oportunismo",
    requirements: ["class-level:6"],
    effect: {
      oncePerRound: true,
      immediateMeleeAttackAgainstMarkedTarget: true,
    },
    effectDescription:
      "Uma vez por rodada, aproveita uma abertura para atacar imediatamente um inimigo vulnerável.",
  },
  {
    id: "defensive-roll",
    name: "Rolamento Defensivo",
    requirements: ["trained:reflexes"],
    effect: { reduceDamageWithReflexes: true, avoidsProne: true },
    effectDescription:
      "Usa uma esquiva acrobática para reduzir dano recebido e evitar cair.",
  },
  {
    id: "mana-theft",
    name: "Roubo de Mana",
    requirements: [],
    effect: {
      temporaryManaPerSneakDamageDie: 1,
      targetLosesManaPerDie: 1,
      oncePerScene: true,
    },
    effectDescription:
      "Uma vez por cena, ao causar dano com ataque furtivo, recebe 1 PM temporário e o alvo perde 1 PM para cada dado de ataque furtivo.",
  },
];

import type { ClassPowerEntry } from "./index.ts";

export const roguePowers: ClassPowerEntry[] = [
  {
    id: "underworld-contacts",
    name: "Contatos no Submundo",
    requirements: [],
    effect: {
      manaCost: 2,
      test: "Carisma",
      difficulty: 10,
      investigationBonus: 5,
      purchaseDiscount: 0.2,
      minimumCommunity: "village",
    },
    effectDescription:
      "Ao chegar em uma comunidade do tamanho de uma vila ou maior, você pode gastar 2 PM e fazer um teste de Carisma (CD 10). Se passar, enquanto estiver ali recebe +5 em Investigação para interrogar, compra itens mundanos, poções e pergaminhos com 20% de desconto (não cumulativo com barganha e outros descontos) e, a critério do mestre, tem acesso a itens e serviços proibidos (como armas de pólvora e venenos).",
  },
  {
    id: "ambush",
    name: "Emboscar",
    requirements: ["trained:stealth"],
    effect: { manaCost: 2, extraStandardAction: true, firstRoundOnly: true },
    effectDescription:
      "Na primeira rodada de cada combate, você pode gastar 2 PM para executar uma ação padrão adicional no seu turno.",
  },
  {
    id: "assassinate",
    name: "Assassinar",
    requirements: ["class-level:5"],
    effect: {
      actionType: "movement",
      manaCost: 3,
      range: "short",
      doublesSneakAttackDice: true,
      duration: "until end of your next turn",
    },
    effectDescription:
      "Com uma ação de movimento e 3 PM, você analisa uma criatura em alcance curto. Até o fim do seu próximo turno, o primeiro Ataque Furtivo que causar dano a ela tem os dados extras de dano dessa habilidade dobrados.",
  },
  {
    id: "escapist",
    name: "Escapista",
    requirements: [],
    effect: {
      skillBonus: {
        acrobaticsToEscape: 5,
        acrobaticsTightSpace: 5,
        acrobaticsPastEnemy: 5,
      },
      resistMovementEffectsBonus: 5,
    },
    effectDescription:
      "Você recebe +5 em testes de Acrobacia para escapar, passar por espaço apertado e passar por inimigo, e em testes para resistir a efeitos de movimento.",
  },
  {
    id: "formidable-escape",
    name: "Fuga Formidável",
    requirements: ["attribute:intelligence:1"],
    effect: {
      actionType: "full",
      manaCost: 1,
      movementBonus: "3 m",
      skillBonus: { acrobatics: 5, athletics: 5 },
      ignoresDifficultTerrain: true,
      duration: "scene",
    },
    effectDescription:
      "Com uma ação completa e 1 PM, você analisa o lugar em que está. Até o fim da cena, recebe +3 m de deslocamento e +5 em Acrobacia e Atletismo, e ignora penalidades de terreno difícil. Perde os benefícios se fizer uma ação que não seja diretamente ligada a fugir (só pode atacar um inimigo que bloqueie o caminho, por exemplo) e só pode ajudar aliados que estejam tentando escapar.",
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
      skillBonus: { investigationToFindTraps: 5 },
      trapSaveBonus: 5,
      disableMechanismAction: "standard",
    },
    effectDescription:
      "Você recebe +5 em Investigação para encontrar armadilhas e em testes de resistência contra elas. Além disso, desabilita mecanismos com uma ação padrão, em vez de 1d4 rodadas (veja Ladinagem).",
  },
  {
    id: "thief",
    name: "Gatuno",
    requirements: [],
    effect: {
      skillBonus: { athletics: 2 },
      notFlatFootedWhileClimbing: true,
      climbSpeed: "full",
    },
    effectDescription:
      "Você recebe +2 em Atletismo. Ao escalar, não fica desprevenido e avança seu deslocamento normal, em vez da metade.",
  },
  {
    id: "shadow",
    name: "Sombra",
    requirements: ["trained:stealth"],
    effect: {
      skillBonus: { stealth: 2 },
      noStealthPenaltyAtNormalSpeed: true,
      conspicuousActionPenalty: -10,
    },
    effectDescription:
      "Você recebe +2 em Furtividade, não sofre penalidade em Furtividade por se mover no deslocamento normal e reduz para –10 a penalidade por atacar e fazer outras ações chamativas.",
  },
  {
    id: "arcane-thief",
    name: "Ladrão Arcano",
    requirements: ["power:mana-theft", "class-level:13"],
    effect: {
      stealSpell: true,
      manaCostPerCircle: 1,
      maxCircle: 4,
      spellcastingAttribute: "intelligence",
      duration: "scene",
    },
    effectDescription:
      "Ao causar dano com ataque furtivo em uma criatura capaz de lançar magias, você pode “roubar” uma magia que já a tenha visto lançar, pagando 1 PM por círculo (até o 4º círculo). Até o fim da cena, pode lançá-la (atributo-chave Inteligência).",
  },
  {
    id: "magic-trick",
    name: "Truque Mágico",
    requirements: ["attribute:intelligence:1"],
    repeatable: true,
    effect: {
      learnOneSpell: { circles: [1], type: "arcane" },
      spellcastingAttribute: "intelligence",
    },
    effectDescription:
      "Você aprende e pode lançar uma magia arcana de 1º círculo à sua escolha, pagando o custo normal em PM (atributo-chave Inteligência). Pode escolher este poder quantas vezes quiser.",
  },
  {
    id: "rogue-speed",
    name: "Velocidade Ladina",
    requirements: ["attribute:dexterity:2", "trained:initiative"],
    effect: { manaCost: 2, oncePerRound: true, extraMovementAction: true },
    effectDescription:
      "Uma vez por rodada, você pode gastar 2 PM para realizar uma ação de movimento adicional no seu turno.",
  },
  {
    id: "hand-over-mouth",
    name: "Mão na Boca",
    requirements: ["trained:fight"],
    effect: {
      grappleBonus: 2,
      freeGrappleOnSneakAttackVsFlatFooted: true,
      silencesGrappledTarget: true,
    },
    effectDescription:
      "Você recebe +2 em testes de agarrar. Ao acertar um ataque furtivo contra criatura desprevenida, pode fazer um teste de agarrar como ação livre; se agarrá-la, ela não pode falar enquanto estiver agarrada.",
  },
  {
    id: "persistent-poison",
    name: "Veneno Persistente",
    requirements: ["power:potent-poison", "class-level:8"],
    effect: { poisonLastsAttacks: 3 },
    effectDescription:
      "Ao aplicar uma dose de veneno a uma arma, o veneno dura por três ataques em vez de um.",
  },
  {
    id: "quick-hands",
    name: "Mãos Rápidas",
    requirements: ["attribute:dexterity:2", "trained:thievery"],
    effect: {
      manaCost: 1,
      oncePerRound: true,
      freeActionSkills: ["lockpicking", "hide-item", "pickpocket", "sabotage"],
    },
    effectDescription:
      "Uma vez por rodada, ao fazer teste de Ladinagem para abrir fechaduras, ocultar item, punga ou sabotar, você pode pagar 1 PM para fazê-lo como ação livre.",
  },
  {
    id: "potent-poison",
    name: "Veneno Potente",
    requirements: ["trained:craft-alchemist"],
    effect: { poisonDCBonus: 5 },
    effectDescription:
      "A CD para resistir aos venenos que você usa aumenta em +5.",
  },
  {
    id: "criminal-mind",
    name: "Mente Criminosa",
    requirements: ["attribute:intelligence:1"],
    effect: {
      skillBonusAttribute: "intelligence",
      skills: ["thievery", "stealth"],
    },
    effectDescription: "Você soma sua Inteligência em Ladinagem e Furtividade.",
  },
  {
    id: "opportunism",
    name: "Oportunismo",
    requirements: ["class-level:6"],
    effect: {
      manaCost: 2,
      oncePerRound: true,
      meleeAttackWhenAllyDamagesAdjacentEnemy: true,
    },
    effectDescription:
      "Uma vez por rodada, quando um inimigo adjacente sofre dano de um aliado seu, você pode gastar 2 PM para fazer um ataque corpo a corpo contra ele.",
  },
  {
    id: "defensive-roll",
    name: "Rolamento Defensivo",
    requirements: ["trained:reflexes"],
    effect: { manaCost: 2, damageReduction: "half", becomesProneAfter: true },
    effectDescription:
      "Sempre que sofre dano, você pode gastar 2 PM para reduzi-lo à metade. Depois de usar este poder, você fica caído.",
  },
  {
    id: "mana-theft",
    name: "Roubo de Mana",
    requirements: ["power:magic-trick", "class-level:7"],
    effect: {
      temporaryManaPerSneakDamageDie: 1,
      targetLosesManaPerDie: 1,
      oncePerScenePerCreature: true,
    },
    effectDescription:
      "Ao causar dano com ataque furtivo, para cada 1d6 de dano do ataque furtivo você recebe 1 PM temporário e a criatura perde 1 PM (se tiver). Só pode usar este poder uma vez por cena contra a mesma criatura.",
  },
];

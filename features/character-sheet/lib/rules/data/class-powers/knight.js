export const knightPowers = [
  {
    id: "honor-armor",
    name: "Armadura da Honra",
    requirements: [],
    effect: {
      temporaryHitPoints: "class-level + charisma",
      duration: "scene",
    },
    effectDescription:
      "No início de cada cena, recebe PV temporários iguais ao nível de cavaleiro + Carisma.",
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
      duration: "adventure",
    },
    effectDescription:
      "Conclama pessoas sem título ou cargo religioso a ajudá-lo como parceiros iniciantes até o fim da aventura, em locais onde sua posição tenha influência.",
  },
  {
    id: "despise-cowards",
    name: "Desprezar os Covardes",
    requirements: [],
    effect: {
      damageReduction: 5,
      onlyWhen: ["prone", "flat-footed", "flanked"],
    },
    effectDescription:
      "Recebe RD 5 quando está caído, desprevenido ou flanqueado.",
  },
  {
    id: "squire",
    name: "Escudeiro",
    requirements: [],
    effect: {
      weaponDamageBonus: 1,
      armorDefenseBonus: 1,
      combatAssistance: true,
    },
    effectDescription:
      "Recebe um escudeiro que melhora armas e armadura e pode ajudá-lo em combate com uma ação de movimento.",
  },
  {
    id: "armor-specialization",
    name: "Especialização em Armadura",
    requirements: ["class-level:12"],
    effect: { damageReduction: 5, requiresHeavyArmor: true },
    effectDescription:
      "Recebe RD 5 enquanto usa armadura pesada, cumulativa com Bastião.",
  },
  {
    id: "banner",
    name: "Estandarte",
    requirements: ["power:noble-title", "class-level:14"],
    effect: {
      temporaryMana: "charisma-minimum-1",
      affectsVisibleAllies: true,
      duration: "scene",
    },
    effectDescription:
      "No início da cena, você e aliados que vejam seu estandarte recebem PM temporários iguais ao Carisma, mínimo 1.",
  },
  {
    id: "etiquette",
    name: "Etiqueta",
    requirements: [],
    effect: {
      diplomacyOrNobilityBonus: 2,
      manaCost: 1,
      rerollSocialSkill: true,
    },
    effectDescription:
      "Recebe +2 em Diplomacia ou Nobreza e pode gastar 1 PM para rolar novamente um teste recém-realizado de uma dessas perícias.",
  },
  {
    id: "destructive-charge",
    name: "Investida Destruidora",
    requirements: [],
    effect: {
      manaCost: 2,
      extraDamage: "2d8",
      declareBeforeAttackRoll: true,
    },
    effectDescription:
      "Ao fazer uma investida, pode gastar 2 PM antes do ataque para causar +2d8 de dano.",
  },
  {
    id: "brave-mount",
    name: "Montaria Corajosa",
    requirements: ["class-feature:knight:knightPath:mount"],
    effect: {
      mountMeleeDamageBonus: "1d6",
      cumulativeWithPartnerBonuses: true,
    },
    effectDescription:
      "Sua montaria concede +1d6 nas rolagens de dano corpo a corpo, cumulativo com qualquer bônus que já forneça como parceiro.",
  },
  {
    id: "page",
    name: "Pajem",
    requirements: [],
    effect: {
      diplomacyBonus: 2,
      improvedRestCondition: true,
      partnerDoesNotCountAgainstLimit: true,
    },
    effectDescription:
      "Recebe um pajem que executa pequenas tarefas, concede +2 em Diplomacia e melhora uma categoria sua condição de descanso.",
  },
  {
    id: "stance-immovable-ram",
    name: "Postura de Combate: Aríete Implacável",
    requirements: [],
    effect: {
      action: "movement",
      manaCost: 2,
      chargeAttackBonus: 2,
      extraManaAttackBonus: 1,
      extraDamageAgainstConstructs: "2d8",
    },
    effectDescription:
      "Aumenta o bônus de ataque em investidas e causa +2d8 contra construtos e objetos; exige deslocamento a cada turno.",
  },
  {
    id: "stance-iron-punishment",
    name: "Postura de Combate: Castigo de Ferro",
    requirements: [],
    effect: {
      adjacentAllyMeleeAttackTriggersCounterattack: true,
      manaCostPerCounterattack: 1,
    },
    effectDescription:
      "Quando um aliado adjacente sofre ataque corpo a corpo, pode gastar 1 PM para atacar o agressor.",
  },
  {
    id: "stance-battle-focus",
    name: "Postura de Combate: Foco de Batalha",
    requirements: [],
    effect: {
      temporaryManaWhenEnemyAttacks: 1,
      maximumTemporaryManaPerScene: "class-level",
    },
    effectDescription:
      "Recebe 1 PM temporário sempre que um inimigo o ataca, limitado ao nível por cena.",
  },
  {
    id: "stance-impassable-wall",
    name: "Postura de Combate: Muralha Intransponível",
    requirements: ["shield-proficiency"],
    effect: {
      defenseBonus: 1,
      reflexesBonus: 1,
      reflexesSuccessNegatesDamage: true,
      movement: 3,
    },
    effectDescription:
      "Com escudo, recebe +1 na Defesa e Reflexos, evita todo o dano ao passar em Reflexos e tem deslocamento reduzido a 3 m.",
  },
  {
    id: "stance-petulant-provocation",
    name: "Postura de Combate: Provocação Petulante",
    requirements: [],
    effect: {
      shortRangeWillSave: true,
      saveAttribute: "charisma",
      failedSaveMustTargetKnightWithHostileActions: true,
    },
    effectDescription:
      "Inimigos em alcance curto que falhem em Vontade contra sua CD de Carisma devem direcionar ações hostis contra você.",
  },
  {
    id: "stance-unshakable-tower",
    name: "Postura de Combate: Torre Inabalável",
    requirements: [],
    effect: { defenseAndResistanceBonus: true },
    effectDescription:
      "Assume postura defensiva que aumenta sua capacidade de resistir a ataques e efeitos.",
  },
  {
    id: "solidity",
    name: "Solidez",
    requirements: ["shield-proficiency"],
    effect: { shieldDefenseBonusAlsoAppliesToSavingThrows: true },
    effectDescription:
      "Aplica o bônus de Defesa do escudo também aos testes de resistência.",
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
      "Adquire um título de nobreza. No início de cada aventura, recebe 20 TO por nível de cavaleiro ou a ajuda de um parceiro veterano. Exige ter conquistado terras ou realizado um serviço para um nobre que possa se tornar seu suserano.",
  },
  {
    id: "armed-tower",
    name: "Torre Armada",
    requirements: [],
    effect: { enemyMissTriggersCounterattack: true },
    effectDescription:
      "Permite aproveitar erros de inimigos para contra-atacar.",
  },
];

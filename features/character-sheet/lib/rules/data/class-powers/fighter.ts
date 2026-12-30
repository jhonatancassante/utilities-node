import type { ClassPowerEntry } from "./index.ts";

export const fighterPowers: ClassPowerEntry[] = [
  {
    id: "improvised-weapon",
    name: "Arma Improvisada",
    requirements: [],
    effect: {
      improvisedWeaponCountsAsUnarmed: true,
      damageStepIncrease: 1,
      searchAction: "movement",
      perceptionDC: 20,
      breaksOnOddMiss: true,
    },
    effectDescription:
      "Atacar com arma improvisada conta como ataque desarmado, mas com dano um passo maior. Uma ação de movimento e um teste de Percepção (CD 20) bastam para achar algo que sirva de arma. Armas improvisadas são frágeis: se você errar o ataque e o resultado do d20 for ímpar, ela quebra.",
  },
  {
    id: "until-hit",
    name: "Até Acertar",
    requirements: [],
    effect: {
      cumulativeUnarmedBonus: { attack: 2, damage: 2 },
      sameOpponent: true,
      endsOnHitOrSceneEnd: true,
    },
    effectDescription:
      "Ao errar um ataque desarmado, você recebe +2 cumulativo nos ataques e no dano desarmado contra o mesmo oponente. Os bônus acabam quando você acertar ou ao fim da cena, o que ocorrer primeiro.",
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
    id: "calloused-arms",
    name: "Braços Calejados",
    requirements: [],
    effect: {
      defenseBonusAttribute: "strength",
      limitedByLevel: true,
      requiresNoArmor: true,
    },
    effectDescription:
      "Sem armadura, você soma sua Força na Defesa, limitada pelo seu nível.",
  },
  {
    id: "headbutt",
    name: "Cabeçada",
    requirements: [],
    effect: {
      manaCost: 2,
      targetFlatFooted: true,
      oncePerSceneAgainstSameTarget: true,
    },
    effectDescription:
      "Ao fazer um ataque desarmado, você pode gastar 2 PM para deixar o oponente desprevenido contra esse ataque. Só pode usar contra o mesmo alvo uma vez por cena.",
  },
  {
    id: "grapple",
    name: "Chave",
    requirements: [
      "attribute:intelligence:1",
      "power:ground-fighter",
      "class-level:4",
    ],
    effect: { grappleDamageStepIncrease: 1 },
    effectDescription:
      "Se estiver agarrando uma criatura e fizer contra ela um teste de manobra para causar dano, o dano desarmado aumenta em um passo.",
  },
  {
    id: "ring-confidence",
    name: "Confiança dos Ringues",
    requirements: ["class-level:8"],
    effect: {
      temporaryManaPerEnemyMeleeMiss: 2,
      temporaryManaPerSceneLimit: "level",
    },
    effectDescription:
      "Quando um inimigo erra um ataque corpo a corpo contra você, você recebe 2 PM temporários, cumulativos. O máximo de PM temporários por cena é igual ao seu nível, e eles somem ao fim da cena.",
  },
  {
    id: "cocky",
    name: "Convencido",
    requirements: [],
    effect: { resistanceBonus: { fear: 5, mental: 5 } },
    effectDescription:
      "Você recebe +5 em testes de resistência contra efeitos de medo e mentais.",
  },
  {
    id: "low-blow",
    name: "Golpe Baixo",
    requirements: [],
    effect: {
      manaCost: 2,
      resistance: "Fortitude (CD For)",
      condition: "stunned",
      durationRounds: 1,
      oncePerScene: true,
    },
    effectDescription:
      "Ao fazer um ataque desarmado, você pode gastar 2 PM. Se acertar, o oponente faz um teste de Fortitude (CD For); se falhar, fica atordoado por uma rodada (uma vez por cena).",
  },
  {
    id: "reckless-blow",
    name: "Golpe Imprudente",
    requirements: [],
    effect: {
      requiresPower: "flash-strike",
      extraUnarmedDamageDie: 1,
      defensePenalty: -5,
    },
    effectDescription:
      "Quando usa Golpe Relâmpago, pode atacar de forma impulsiva: seus ataques desarmados recebem um dado de dano extra do mesmo tipo, mas você sofre –5 na Defesa até o início do seu próximo turno.",
  },
  {
    id: "immobilization",
    name: "Imobilização",
    requirements: ["power:grapple", "class-level:8"],
    effect: {
      actionType: "full",
      maneuverTest: true,
      targetHelpless: true,
      escapeRequiresManeuverTest: true,
    },
    effectDescription:
      "Se estiver agarrando uma criatura, você pode gastar uma ação completa e fazer um teste de manobra contra ela. Se passar, a criatura fica imobilizada: indefesa e incapaz de agir, exceto para tentar se soltar (teste de manobra). Ao se soltar, continua agarrada. Enquanto imobiliza, você sofre as penalidades de agarrar.",
  },
  {
    id: "toughened",
    name: "Trincado",
    requirements: ["attribute:constitution:3", "power:fit", "class-level:10"],
    effect: { unarmedDamageBonusAttribute: "constitution" },
    effectDescription:
      "Você soma sua Constituição nas rolagens de dano desarmado.",
  },
  {
    id: "brawling",
    name: "Trocação",
    requirements: ["class-level:6"],
    effect: {
      extraUnarmedAttack: true,
      manaCostPerExtraAttack: "ataques já realizados na rodada",
    },
    effectDescription:
      "Ao acertar um ataque desarmado, você pode fazer outro contra o mesmo alvo, pagando PM igual ao número de ataques que já fez na rodada (1 PM no primeiro extra, 2 PM no segundo e assim por diante), até errar ou ficar sem PM.",
  },
  {
    id: "street-talk",
    name: "Língua dos Becos",
    requirements: ["attribute:strength:1", "trained:intimidation"],
    effect: {
      manaCost: 1,
      attributeSubstitution: { from: "charisma", to: "strength" },
    },
    effectDescription:
      "Ao fazer um teste de perícia baseada em Carisma, você pode pagar 1 PM para usar Força no lugar desse atributo.",
  },
  {
    id: "chaotic-brawling",
    name: "Trocação Tumultuosa",
    requirements: ["power:brawling", "class-level:8"],
    effect: {
      manaCost: 2,
      attackAllAdjacentCreatures: true,
      includesAllies: true,
    },
    effectDescription:
      "Ao usar a ação agredir para fazer um ataque desarmado, você pode gastar 2 PM para atingir todas as criaturas adjacentes, aliados inclusive. Declare antes de rolar; o resultado do teste é comparado com a Defesa de cada criatura.",
  },
  {
    id: "ground-fighter",
    name: "Lutador de Chão",
    requirements: [],
    effect: {
      grappleAndTripAttackBonus: 2,
      manaCost: 1,
      freeActionTripOnGrapple: true,
    },
    effectDescription:
      "Você recebe +2 em testes de ataque para agarrar e derrubar. Ao agarrar uma criatura, pode gastar 1 PM para fazer contra ela a manobra derrubar como ação livre.",
  },
  {
    id: "arena-name",
    name: "Nome na Arena",
    requirements: ["class-level:11"],
    effect: {
      oncePerScene: true,
      actionType: "full",
      skillTest: "Luta",
      difficulty: 10,
      charismaSkillBonus: 2,
      bonusPerExtra10: 2,
    },
    effectDescription:
      "Uma vez por cena, você gasta uma ação completa e faz um teste de Luta (CD 10) para impressionar os presentes. Se passar, recebe +2 em perícias originalmente baseadas em Carisma até o fim da cena, e a atitude de quem for fã de lutas melhora em uma categoria. O bônus sobe em +2 para cada 10 pontos acima da CD.",
  },
  {
    id: "bully",
    name: "Valentão",
    requirements: [],
    effect: {
      attackAndDamageBonus: 2,
      againstConditions: ["prone", "flat-footed", "flanked", "helpless"],
    },
    effectDescription:
      "Você recebe +2 em ataques e dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos.",
  },
  {
    id: "flying-kick",
    name: "Voadora",
    requirements: [],
    effect: {
      manaCost: 2,
      damageDicePerDistance: { die: "d6", perMeters: 3 },
      limitedByLevel: true,
    },
    effectDescription:
      "Ao fazer uma investida desarmada, você pode gastar 2 PM para receber +1d6 de dano para cada 3 m percorridos até o oponente, limitado pelo seu nível.",
  },
  {
    id: "adamant-fists",
    name: "Punhos de Adamante",
    requirements: ["class-level:8"],
    effect: { ignoredDamageReduction: 10 },
    effectDescription:
      "Seus ataques desarmados ignoram 10 pontos de redução de dano do alvo.",
  },
  {
    id: "trip",
    name: "Rasteira",
    requirements: [],
    effect: { manaCost: 2, maxTargetSize: "one-larger", condition: "prone" },
    effectDescription:
      "Ao fazer um ataque desarmado contra criatura até uma categoria de tamanho maior que a sua, você pode gastar 2 PM. Se acertar, a criatura fica caída.",
  },
  {
    id: "fit",
    name: "Sarado",
    requirements: ["attribute:strength:3"],
    effect: {
      hitPointsBonusAttribute: "strength",
      fortitudeBonusAttribute: "strength",
      diplomacyAttributeSubstitution: "strength",
    },
    effectDescription:
      "Você soma sua Força aos pontos de vida totais e à Fortitude. Também pode usar Força no lugar de Carisma em Diplomacia com pessoas que se atraiam por físicos definidos.",
  },
  {
    id: "devastating-sequence",
    name: "Sequência Destruidora",
    requirements: ["power:brawling", "class-level:12"],
    effect: {
      manaCost: 2,
      timing: "start-of-turn",
      minimumDeclaredHits: 2,
      cumulativeDamageBonusPerHit: 4,
    },
    effectDescription:
      "No início do seu turno, você pode gastar 2 PM e declarar um número (mínimo 2). Se acertar essa quantidade de ataques, o último recebe +4 de dano cumulativo por ataque feito (por exemplo, declarando três e acertando três, o terceiro recebe +12 de dano).",
  },
];

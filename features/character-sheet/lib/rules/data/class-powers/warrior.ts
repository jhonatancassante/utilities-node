import type { ClassPowerEntry } from "./index.ts";

export const warriorPowers: ClassPowerEntry[] = [
  {
    id: "ambidexterity",
    name: "Ambidestria",
    requirements: ["attribute:dexterity:2"],
    effect: {
      twoWeaponAttacks: true,
      requiresLightWeapon: true,
      attackPenalty: -2,
      penaltyDuration: "until your next turn",
    },
    effectDescription:
      "Se estiver empunhando duas armas (ao menos uma leve) e fizer a ação agredir, você pode fazer dois ataques, um com cada arma. Se fizer isso, sofre –2 em todos os testes de ataque até o seu próximo turno.",
  },
  {
    id: "fencer",
    name: "Esgrimista",
    requirements: ["attribute:intelligence:1"],
    effect: {
      intelligenceToDamage: true,
      meleeWeaponRestriction: "light-or-agile",
      maximumBonus: "class-level",
    },
    effectDescription:
      "Soma Inteligência ao dano com armas corpo a corpo leves ou ágeis, limitado ao nível de guerreiro.",
  },
  {
    id: "archer",
    name: "Arqueiro",
    requirements: ["attribute:wisdom:1"],
    effect: { wisdomToRangedDamage: true, maximumBonus: "class-level" },
    effectDescription:
      "Soma Sabedoria ao dano com armas de ataque à distância, limitado ao nível de guerreiro.",
  },
  {
    id: "weapon-specialization",
    name: "Especialização em Arma",
    requirements: [],
    repeatable: true,
    effect: { selectedWeaponDamageBonus: 2 },
    effectDescription:
      "Escolhe uma arma e recebe +2 no dano com ela; pode escolher novamente para outras armas.",
  },
  {
    id: "reflex-attack",
    name: "Ataque Reflexo",
    requirements: ["attribute:dexterity:1"],
    effect: {
      manaCost: 1,
      triggers: [
        "target-becomes-flat-footed",
        "target-leaves-reach-voluntarily",
      ],
      oncePerTargetPerRound: true,
    },
    effectDescription:
      "Se um alvo ao alcance dos seus ataques corpo a corpo ficar desprevenido ou se mover voluntariamente para fora desse alcance, você pode gastar 1 PM para fazer um ataque corpo a corpo contra ele (uma vez por alvo a cada rodada).",
  },
  {
    id: "armor-specialization",
    name: "Especialização em Armadura",
    requirements: ["class-level:12"],
    effect: { damageReduction: 5, requiresHeavyArmor: true },
    effectDescription:
      "Você recebe redução de dano 5 se estiver usando armadura pesada.",
  },
  {
    id: "grazing-blow",
    name: "Golpe de Raspão",
    requirements: [],
    effect: { oncePerRound: true, manaCost: 2, damageOnMiss: 0.5 },
    effectDescription:
      "Uma vez por rodada, ao errar ataque, pode gastar 2 PM para causar metade do dano que causaria.",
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
    id: "run-and-hit",
    name: "Bater e Correr",
    requirements: [],
    effect: {
      afterChargeAttackMayContinueMovement: true,
      manaCost: 2,
      chargeIgnoresDifficultTerrainAndDefensePenalty: true,
    },
    effectDescription:
      "Após investir, pode continuar se movendo até o limite do deslocamento; com +2 PM, pode investir em terreno difícil sem a penalidade na Defesa.",
  },
  {
    id: "demolishing-blow",
    name: "Golpe Demolidor",
    requirements: [],
    effect: { manaCost: 2, ignoreObjectDamageReduction: true },
    effectDescription:
      "Ao quebrar ou atacar um objeto, gasta 2 PM para ignorar sua redução de dano.",
  },
  {
    id: "personal-blow",
    name: "Golpe Pessoal",
    requirements: ["class-level:5"],
    effect: { customizableAttack: true, effectsAndCostsDefinedByBuild: true },
    effectDescription:
      "Cria um ataque especial combinando efeitos positivos e negativos, com custo mínimo de 1 PM; pode ser reconstruído ao subir de nível.",
  },
  {
    id: "destroyer",
    name: "Destruidor",
    requirements: ["attribute:strength:1"],
    effect: {
      rerollWeaponDamageResults: [1, 2],
      weaponRestriction: "two-handed-melee",
    },
    effectDescription:
      "Com arma corpo a corpo de duas mãos, pode rolar novamente resultados 1 ou 2 nos dados de dano.",
  },
  {
    id: "momentum",
    name: "Ímpeto",
    requirements: [],
    effect: { manaCost: 1, movementBonus: 6, durationRounds: 1 },
    effectDescription:
      "Gasta 1 PM para aumentar o deslocamento em 6 m por uma rodada.",
  },
  {
    id: "weapon-master",
    name: "Mestre em Arma",
    requirements: ["power:weapon-specialization", "class-level:12"],
    effect: { selectedWeaponDamageStep: 1, manaCost: 2, rerollAttack: true },
    effectDescription:
      "Com a arma escolhida em Especialização em Arma, aumenta o dano em um passo e pode gastar 2 PM para rolar novamente um ataque.",
  },
  {
    id: "martial-planning",
    name: "Planejamento Marcial",
    requirements: ["trained:war", "class-level:10"],
    effect: {
      oncePerDay: true,
      preparationHours: 1,
      manaCost: 3,
      temporarilyGainEligiblePower: true,
    },
    effectDescription:
      "Uma vez por dia, prepara-se por uma hora e 3 PM para receber temporariamente um poder de guerreiro ou combate cujos requisitos cumpra.",
  },
  {
    id: "break-resistance",
    name: "Romper Resistências",
    requirements: [],
    effect: { specialAttackAdditionalMana: 1, ignoreDamageReduction: 10 },
    effectDescription:
      "Ao usar Ataque Especial, pode gastar +1 PM para ignorar 10 pontos de redução de dano.",
  },
  {
    id: "solidity",
    name: "Solidez",
    requirements: [],
    effect: { shieldDefenseBonusAlsoAppliesToSavingThrows: true },
    effectDescription:
      "Aplica o bônus de Defesa do escudo também aos testes de resistência.",
  },
  {
    id: "pain-tornado",
    name: "Tornado de Dor",
    requirements: ["class-level:6"],
    effect: {
      action: "standard",
      manaCost: 2,
      attackAllEnemiesInNaturalReach: true,
      damageBonusPerHit: 2,
    },
    effectDescription:
      "Faz um ataque contra cada inimigo em alcance natural e aplica dano com +2 cumulativo por acerto.",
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
      "Recebe +2 em ataques e dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos.",
  },
];

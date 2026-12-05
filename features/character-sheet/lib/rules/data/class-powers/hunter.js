export const hunterPowers = [
  {
    id: "ambidexterity",
    name: "Ambidestria",
    requirements: ["attribute:dexterity:2"],
    effect: { offHandPenaltyReduction: 2 },
    effectDescription: "Reduz as penalidades por lutar com duas armas.",
  },
  {
    id: "trap-spikes",
    name: "Armadilha: Espinhos",
    requirements: [],
    effect: {
      trap: true,
      damage: "6d6",
      area: "3m-square",
      reflexesSave: "wisdom",
      successDamageFraction: 0.5,
    },
    effectDescription:
      "Prepara armadilha que causa 6d6 de dano à primeira criatura que entrar na área; Reflexos reduz o dano à metade.",
  },
  {
    id: "trap-net",
    name: "Armadilha: Rede",
    requirements: [],
    effect: {
      trap: true,
      area: "3m-square",
      entanglesCreatures: true,
      movementDeniedUntilEscape: true,
    },
    effectDescription:
      "Prepara armadilha que deixa todas as criaturas na área enredadas e incapazes de sair até escapar.",
  },
  {
    id: "trap-arataca",
    name: "Armadilha: Arataca",
    requirements: [],
    effect: { trap: true, damage: "2d6-piercing", condition: "grappled" },
    effectDescription:
      "A vítima sofre 2d6 de dano de perfuração e fica agarrada; escapa com ação padrão e teste de Força ou Acrobacia contra CD de Sabedoria.",
  },
  {
    id: "trap-loop",
    name: "Armadilha: Laço",
    requirements: [],
    effect: {
      trap: true,
      reflexesSave: true,
      successCondition: "prone",
      failureCondition: "grappled",
    },
    effectDescription:
      "A vítima faz Reflexos contra CD de Sabedoria; se passar, fica caída, se falhar, fica agarrada.",
  },
  {
    id: "trapper",
    name: "Armadilheiro",
    requirements: [
      "power:trap-arataca-or-trap-spikes-or-trap-loop-or-trap-net",
      "class-level:5",
    ],
    effect: { trapSearchAndSaveDcBonus: 5, wisdomToTrapDamage: true },
    effectDescription:
      "Aumenta em +5 a CD para encontrar e resistir às suas armadilhas e soma Sabedoria ao dano delas.",
  },
  {
    id: "archer",
    name: "Arqueiro",
    requirements: ["attribute:wisdom:1"],
    effect: { wisdomToRangedWeaponDamage: true, maximumBonus: "class-level" },
    effectDescription:
      "Soma Sabedoria ao dano com armas de ataque à distância, limitado ao nível de caçador.",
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
    id: "wild-empathy",
    name: "Empatia Selvagem",
    requirements: [],
    effect: {
      communicateWithAnimals: true,
      useAnimalHandlingForDiplomacy: true,
    },
    effectDescription:
      "Comunica-se com animais por linguagem corporal e vocalizações e usa Adestramento para mudar atitude e persuadir.",
  },
  {
    id: "skirmish",
    name: "Escaramuça",
    requirements: ["attribute:dexterity:2", "class-level:6"],
    effect: {
      afterMovement: 6,
      defenseBonus: 2,
      reflexesBonus: 2,
      damageBonus: "1d8",
      noHeavyArmor: true,
    },
    effectDescription:
      "Após mover-se pelo menos 6 m, recebe +2 na Defesa e Reflexos e +1d8 no dano até o próximo turno; não funciona com armadura pesada.",
  },
  {
    id: "improved-skirmish",
    name: "Escaramuça Superior",
    requirements: ["power:skirmish", "class-level:12"],
    effect: { defenseBonus: 5, reflexesBonus: 5, damageBonus: "1d12" },
    effectDescription:
      "Aumenta os bônus de Escaramuça para +5 na Defesa e Reflexos e +1d12 no dano.",
  },
  {
    id: "stalk",
    name: "Espreitar",
    requirements: [],
    effect: {
      markedTargetSkillBonus: 1,
      bonusPerAdditionalMana: 1,
      doublesWithEnemy: true,
    },
    effectDescription:
      "Ao usar Marca da Presa, recebe bônus em perícias contra o alvo, aumentado por PM adicional e dobrado contra seu Inimigo.",
  },
  {
    id: "healing-herbs",
    name: "Ervas Curativas",
    requirements: [],
    effect: {
      action: "full",
      manaLimit: "wisdom",
      healingPerMana: "2d6",
      orRemovesPoisoned: true,
      adjacentTarget: true,
    },
    effectDescription:
      "Usa ervas para curar 2d6 PV por PM ou remover envenenado, em si ou aliado adjacente.",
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
    id: "favored-enemy",
    name: "Inimigo de (Criatura)",
    requirements: [],
    repeatable: true,
    effect: { selectedCreatureTypeDamageDiceDouble: true },
    effectDescription:
      "Escolhe um tipo de criatura ou duas raças humanoides; dobra os dados de dano adicional de Marca da Presa contra elas.",
  },
  {
    id: "falcon-eye",
    name: "Olho do Falcão",
    requirements: [],
    effect: { preyMarkRange: "long" },
    effectDescription:
      "Permite usar Marca da Presa contra criaturas em alcance longo.",
  },
  {
    id: "weak-point",
    name: "Ponto Fraco",
    requirements: [],
    effect: { markedTargetThreatRangeBonus: 2, doublesWithEnemy: true },
    effectDescription:
      "Concede +2 na margem de ameaça contra a criatura marcada; o bônus dobra contra seu Inimigo.",
  },
  {
    id: "animal-companion",
    name: "Companheiro Animal",
    requirements: ["attribute:charisma:1", "trained:animalHandling"],
    repeatable: true,
    effect: { grantsAnimalPartner: true },
    effectDescription:
      "Recebe um companheiro animal como parceiro; pode escolher novamente, respeitando o limite de parceiros.",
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
    id: "ambush-pounce",
    name: "Bote",
    requirements: [
      "power:ambidexterity",
      "attribute:dexterity:2",
      "class-level:6",
    ],
    effect: { chargeWithTwoWeaponsExtraOffhandAttack: true, manaCost: 1 },
    effectDescription:
      "Ao investir empunhando duas armas, gasta 1 PM para fazer um ataque adicional com a arma secundária.",
  },
  {
    id: "camouflage",
    name: "Camuflagem",
    requirements: ["class-level:6"],
    effect: { manaCost: 2, hideWithoutCover: true },
    effectDescription:
      "Gasta 2 PM para se esconder mesmo sem camuflagem ou cobertura disponível.",
  },
  {
    id: "blade-rain",
    name: "Chuva de Lâminas",
    requirements: [
      "attribute:dexterity:4",
      "power:ambidexterity",
      "class-level:12",
    ],
    effect: {
      oncePerRound: true,
      manaCost: 2,
      extraPrimaryWeaponAttack: true,
    },
    effectDescription:
      "Uma vez por rodada, ao usar Ambidestria, gasta 2 PM para fazer um ataque adicional com a arma primária.",
  },
  {
    id: "nature-bond",
    name: "Elo com a Natureza",
    requirements: ["attribute:wisdom:1", "class-level:3"],
    effect: {
      manaBonus: "wisdom",
      learnSpell: "caminhos-da-natureza",
      spellcastingAttribute: "wisdom",
    },
    effectDescription:
      "Soma Sabedoria aos PM e aprende Caminhos da Natureza como magia divina.",
  },
];

export const hunterTrapRules = Object.freeze({
  preparationAction: "full",
  manaCost: 3,
  area: "3m-square-adjacent",
  trigger: "first-creature-entering-area",
  visiblePreparationRevealsTrap: true,
  hiddenTrapSearch: {
    action: "standard",
    skill: "investigation",
    difficulty: "wisdom",
  },
  canApplyPoison: true,
  requiresSuitableEnvironment: true,
});

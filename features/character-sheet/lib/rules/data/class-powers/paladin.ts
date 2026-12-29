import type { ClassPowerEntry } from "./index.ts";

export const paladinPowers: ClassPowerEntry[] = [
  {
    id: "sacred-weapon",
    name: "Arma Sagrada",
    requirements: ["devotee-except:lena,marah"],
    effect: { divineStrikeDie: "d12", requiresDeityFavoredWeapon: true },
    effectDescription:
      "Ao usar Golpe Divino para atacar com a arma preferida da sua divindade, o dado de dano de Golpe Divino aumenta para d12.",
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
    id: "anti-magic-aura",
    name: "Aura Antimagia",
    requirements: ["class-level:14"],
    effect: {
      requiresAura: true,
      rerollSavesVsMagic: true,
      affects: "you and allies in aura",
    },
    effectDescription:
      "Enquanto sua aura estiver ativa, você e os aliados dentro dela podem rolar novamente qualquer teste de resistência contra magia recém realizado.",
  },
  {
    id: "burning-aura",
    name: "Aura Ardente",
    requirements: ["class-level:10"],
    effect: {
      requiresAura: true,
      damageType: "light",
      damage: "5+charisma",
      appliesTo: ["spirits", "undead"],
      timing: "start-of-your-turn",
    },
    effectDescription:
      "Enquanto sua aura estiver ativa, no início de cada turno seu, espíritos e mortos-vivos à sua escolha dentro dela sofrem dano de luz igual a 5 + seu Carisma.",
  },
  {
    id: "healing-aura",
    name: "Aura de Cura",
    requirements: ["class-level:6"],
    effect: {
      requiresAura: true,
      healing: "5+charisma",
      timing: "start-of-your-turn",
      affects: "you and chosen allies",
    },
    effectDescription:
      "Enquanto sua aura estiver ativa, no início dos seus turnos, você e os aliados à sua escolha dentro dela recuperam PV iguais a 5 + seu Carisma.",
  },
  {
    id: "invincibility-aura",
    name: "Aura de Invencibilidade",
    requirements: ["class-level:18"],
    effect: {
      requiresAura: true,
      ignoreFirstDamageInScene: true,
      affects: "you and allies in aura",
    },
    effectDescription:
      "Enquanto sua aura estiver ativa, você ignora o primeiro dano que sofrer na cena, e o mesmo vale para os aliados dentro dela.",
  },
  {
    id: "powerful-aura",
    name: "Aura Poderosa",
    requirements: ["class-level:6"],
    effect: { auraRadius: "30 m" },
    effectDescription: "O raio da sua aura aumenta para 30 m.",
  },
  {
    id: "judgment-salvation",
    name: "Julgamento Divino: Salvação",
    requirements: [],
    effect: {
      judgment: true,
      manaCost: 2,
      range: "short",
      healOnMeleeHit: 5,
      duration: "scene",
    },
    effectDescription:
      "Julgamento Divino. Você gasta 2 PM e marca um inimigo em alcance curto. Até o fim da cena, quando acerta um ataque corpo a corpo nele, recupera 5 PV.",
  },
  {
    id: "divine-glow",
    name: "Fulgor Divino",
    requirements: [],
    effect: {
      trigger: "divine-strike",
      condition: "dazzled",
      range: "short",
      duration: "until start of your next turn",
    },
    effectDescription:
      "Quando usa Golpe Divino, todos os inimigos em alcance curto ficam ofuscados até o início do seu próximo turno.",
  },
  {
    id: "judgment-remorse",
    name: "Julgamento Divino: Arrependimento",
    requirements: [],
    effect: {
      judgment: true,
      manaCost: 2,
      range: "short",
      resistance: "Vontade (CD Car)",
      condition: "stunned",
      oncePerScene: true,
    },
    effectDescription:
      "Julgamento Divino. Você gasta 2 PM e marca um inimigo em alcance curto. Na próxima vez que ele acertar um ataque em você ou em um aliado, faz teste de Vontade (CD Car); se falhar, fica atordoado no próximo turno dele (uma vez por cena).",
  },
  {
    id: "judgment-vindication",
    name: "Julgamento Divino: Vindicação",
    requirements: [],
    effect: {
      judgment: true,
      manaCost: 2,
      attackBonus: 1,
      damageBonus: "1d8",
      otherTargetsAttackPenalty: -5,
      scalesEvery: 5,
      extraManaPerStep: 1,
    },
    effectDescription:
      "Julgamento Divino. Você gasta 2 PM e marca um inimigo que tenha causado dano a você ou aos seus aliados na cena: recebe +1 em ataque e +1d8 de dano contra ele, mas –5 em ataques contra outros alvos. No 5º nível e a cada cinco níveis seguintes, pode pagar +1 PM para aumentar o bônus de ataque em +1 e o de dano em +1d8. O efeito termina se o alvo ficar inconsciente.",
  },
  {
    id: "judgment-authority",
    name: "Julgamento Divino: Autoridade",
    requirements: [],
    effect: {
      judgment: true,
      manaCost: 1,
      range: "short",
      opposedTest: "Diplomacia x Vontade",
      oncePerScene: true,
      mental: true,
    },
    effectDescription:
      "Julgamento Divino. Você gasta 1 PM e comanda uma criatura em alcance curto, com teste de Diplomacia oposto ao de Vontade dela. Se vencer, ela obedece a um comando simples, como “pare” ou “largue a arma” (uma vez por cena). Efeito mental.",
  },
  {
    id: "judgment-zeal",
    name: "Julgamento Divino: Zelo",
    requirements: [],
    effect: {
      judgment: true,
      manaCost: 1,
      range: "long",
      doubleMovementTowardTarget: true,
      duration: "scene",
    },
    effectDescription:
      "Julgamento Divino. Você gasta 1 PM e marca um alvo em alcance longo. Pelo resto da cena, ao se mover na direção dele, você usa o dobro do seu deslocamento.",
  },
  {
    id: "judgment-courage",
    name: "Julgamento Divino: Coragem",
    requirements: [],
    effect: {
      judgment: true,
      manaCost: 2,
      range: "short",
      fearImmunity: true,
      attackBonusAgainstHighestCR: 2,
    },
    effectDescription:
      "Julgamento Divino. Você gasta 2 PM para inspirar coragem em uma criatura em alcance curto (você inclusive): ela fica imune a efeitos de medo e recebe +2 em ataques contra o inimigo de maior ND da cena.",
  },
  {
    id: "judgment-illumination",
    name: "Julgamento Divino: Iluminação",
    requirements: [],
    effect: {
      judgment: true,
      range: "short",
      temporaryManaOnMeleeHit: 2,
      oncePerScene: true,
    },
    effectDescription:
      "Julgamento Divino. Você marca um inimigo em alcance curto. Ao acertar um ataque corpo a corpo nele, recebe 2 PM temporários. Só pode proferir este julgamento uma vez por cena.",
  },
  {
    id: "judgment-justice",
    name: "Julgamento Divino: Justiça",
    requirements: [],
    effect: {
      judgment: true,
      manaCost: 2,
      range: "short",
      resistance: "Vontade (CD Car)",
      damageType: "light",
      reflectedDamage: "half",
    },
    effectDescription:
      "Julgamento Divino. Você gasta 2 PM e marca um inimigo em alcance curto. Na próxima vez que ele causar dano em você ou em um aliado, faz teste de Vontade (CD Car); se falhar, sofre dano de luz igual à metade do dano que causou.",
  },
  {
    id: "judgment-liberation",
    name: "Julgamento Divino: Libertação",
    requirements: [],
    effect: {
      judgment: true,
      manaCost: 5,
      range: "short",
      removesNegativeCondition: true,
    },
    effectDescription:
      "Julgamento Divino. Você gasta 5 PM para cancelar uma condição negativa qualquer (como abalado ou paralisado) que esteja afetando uma criatura em alcance curto.",
  },
  {
    id: "prayer",
    name: "Orar",
    requirements: [],
    repeatable: true,
    effect: { learnOneDivineSpell: 1, spellcastingAttribute: "wisdom" },
    effectDescription:
      "Aprende uma magia divina de 1º círculo; pode ser escolhido novamente.",
  },
  {
    id: "virtue-charity",
    name: "Virtude Paladinesca: Caridade",
    requirements: [],
    effect: { virtue: true, allyTargetedAbilityCostReduction: 1 },
    effectDescription:
      "Virtude Paladinesca. O custo das suas habilidades de paladino que tenham um aliado como alvo é reduzido em 1 PM.",
  },
  {
    id: "virtue-chastity",
    name: "Virtude Paladinesca: Castidade",
    requirements: [],
    effect: {
      virtue: true,
      enchantmentImmunity: true,
      insightBonusToDetectBluff: 5,
    },
    effectDescription:
      "Virtude Paladinesca. Você fica imune a efeitos de encantamento e recebe +5 em Intuição para perceber blefes.",
  },
  {
    id: "virtue-compassion",
    name: "Virtude Paladinesca: Compaixão",
    requirements: [],
    effect: { virtue: true, layOnHandsRange: "short", healingPerMana: "2d6+1" },
    effectDescription:
      "Virtude Paladinesca. Você pode usar Cura pelas Mãos em alcance curto e, para cada PM gasto, cura 2d6+1 em vez de 1d8+1.",
  },
  {
    id: "virtue-humility",
    name: "Virtude Paladinesca: Humildade",
    requirements: [],
    effect: {
      virtue: true,
      firstRoundActionType: "full",
      temporaryManaAttribute: "charisma",
      duration: "scene",
    },
    effectDescription:
      "Virtude Paladinesca. Na primeira rodada de um combate, você pode gastar uma ação completa para rezar e pedir orientação, recebendo PM temporários iguais ao seu Carisma até o fim da cena.",
  },
  {
    id: "virtue-temperance",
    name: "Virtude Paladinesca: Temperança",
    requirements: [],
    effect: { virtue: true, consumableDoses: 2 },
    effectDescription:
      "Virtude Paladinesca. Ao ingerir alimento, item alquímico ou poção, você consome só metade: cada item rende duas doses para você.",
  },
];

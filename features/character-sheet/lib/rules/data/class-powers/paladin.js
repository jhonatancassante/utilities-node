export const paladinPowers = [
  {
    id: "sacred-weapon",
    name: "Arma Sagrada",
    requirements: ["devotee-except:lena,marah"],
    effect: {
      divineStrikeDamageDie: "d12",
      requiresDeityFavoredWeapon: true,
    },
    effectDescription:
      "Quando usa Golpe Divino com a arma preferida da divindade, o dado de dano do Golpe Divino aumenta para d12.",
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
    effect: { auraSuppressesMagic: true },
    effectDescription:
      "Enquanto a aura estiver ativa, interfere em efeitos mágicos próximos.",
  },
  {
    id: "burning-aura",
    name: "Aura Ardente",
    requirements: ["class-level:10"],
    effect: { auraDamage: "5 + charisma", damageType: "light" },
    effectDescription: "A aura causa dano de luz a inimigos próximos.",
  },
  {
    id: "healing-aura",
    name: "Aura de Cura",
    requirements: ["class-level:6"],
    effect: { auraHealing: "charisma" },
    effectDescription: "A aura restaura PV de aliados próximos.",
  },
  {
    id: "invincibility-aura",
    name: "Aura de Invencibilidade",
    requirements: ["class-level:18"],
    effect: { auraDamageReduction: true },
    effectDescription: "A aura protege você e seus aliados contra dano.",
  },
  {
    id: "powerful-aura",
    name: "Aura Poderosa",
    requirements: ["class-level:6"],
    effect: { auraRadius: 30 },
    effectDescription: "Aumenta o raio da aura para 30 m.",
  },
  {
    id: "judgment-salvation",
    name: "Julgamento Divino: Salvação",
    requirements: [],
    effect: { manaCost: 2, markEnemy: true, allyProtection: true },
    effectDescription:
      "Marca um inimigo e protege aliados contra seus ataques.",
  },
  {
    id: "divine-glow",
    name: "Fulgor Divino",
    requirements: [],
    effect: { divineStrikeAffectsNearbyEnemies: true },
    effectDescription:
      "Amplia o efeito do Golpe Divino para atingir inimigos próximos.",
  },
  {
    id: "judgment-remorse",
    name: "Julgamento Divino: Arrependimento",
    requirements: [],
    effect: { markedEnemyNextAttackPenalty: true },
    effectDescription: "Marca um inimigo e pune sua próxima agressão.",
  },
  {
    id: "judgment-vindication",
    name: "Julgamento Divino: Vindicação",
    requirements: [],
    effect: { markedEnemyDamageRetaliation: true },
    effectDescription:
      "Retalia contra inimigo marcado quando ele causa dano a você ou aliados.",
  },
  {
    id: "judgment-authority",
    name: "Julgamento Divino: Autoridade",
    requirements: [],
    effect: { willSaveOrObey: true },
    effectDescription:
      "Pode compelir um inimigo a obedecer a uma ordem simples após falhar em Vontade.",
  },
  {
    id: "judgment-zeal",
    name: "Julgamento Divino: Zelo",
    requirements: [],
    effect: { doubleMovementTowardMarkedTarget: true },
    effectDescription:
      "Dobra o deslocamento ao se mover na direção do alvo marcado.",
  },
  {
    id: "judgment-courage",
    name: "Julgamento Divino: Coragem",
    requirements: [],
    effect: {
      manaCost: 2,
      fearImmunity: true,
      attackBonusAgainstHighestNdEnemy: 2,
    },
    effectDescription:
      "Inspira uma criatura, tornando-a imune a medo e concedendo +2 em ataques contra o inimigo de maior ND.",
  },
  {
    id: "judgment-illumination",
    name: "Julgamento Divino: Iluminação",
    requirements: [],
    effect: { temporaryManaOnHitMarkedTarget: 2, oncePerScene: true },
    effectDescription:
      "Marca inimigo e concede 2 PM temporários ao acertá-lo em combate corpo a corpo.",
  },
  {
    id: "judgment-justice",
    name: "Julgamento Divino: Justiça",
    requirements: [],
    effect: {
      manaCost: 2,
      markedEnemyRetaliationDamage: "half-damage-as-light",
    },
    effectDescription:
      "Marca inimigo; se ele causar dano a você ou aliado, pode sofrer dano de luz equivalente à metade do dano causado.",
  },
  {
    id: "judgment-liberation",
    name: "Julgamento Divino: Libertação",
    requirements: [],
    effect: { manaCost: 5, removeNegativeCondition: true },
    effectDescription:
      "Remove uma condição negativa de uma criatura em alcance curto.",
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
    effect: { allyTargetedPaladinAbilityCostReduction: 1 },
    effectDescription:
      "Reduz em 1 PM o custo de habilidades de paladino que tenham um aliado como alvo.",
  },
  {
    id: "virtue-chastity",
    name: "Virtude Paladinesca: Castidade",
    requirements: [],
    effect: { immunityToEnchantment: true, insightBonusToDetectBluff: 5 },
    effectDescription:
      "Torna-se imune a encantamento e recebe +5 em Intuição para perceber blefes.",
  },
  {
    id: "virtue-compassion",
    name: "Virtude Paladinesca: Compaixão",
    requirements: [],
    effect: { layOnHandsRange: "short", healingPerMana: "2d6+1" },
    effectDescription:
      "Permite usar Cura pelas Mãos em alcance curto e cura 2d6+1 por PM.",
  },
  {
    id: "virtue-humility",
    name: "Virtude Paladinesca: Humildade",
    requirements: [],
    effect: { firstRoundPrayerTemporaryMana: "charisma" },
    effectDescription:
      "Na primeira rodada, pode rezar para receber PM temporários iguais ao Carisma até o fim da cena.",
  },
  {
    id: "virtue-temperance",
    name: "Virtude Paladinesca: Temperança",
    requirements: [],
    effect: { consumableItemsProvideTwoUses: true },
    effectDescription:
      "Alimentos, itens alquímicos e poções consumidos por você rendem duas doses.",
  },
];

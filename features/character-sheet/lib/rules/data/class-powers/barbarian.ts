import type { ClassPowerEntry } from "./index.ts";

export const barbarianPowers: ClassPowerEntry[] = [
  {
    id: "bronze-soul",
    name: "Alma de Bronze",
    requirements: [],
    effect: { temporaryHitPointsOnRage: "class-level + strength" },
    effectDescription:
      "Ao entrar em Fúria, recebe PV temporários iguais ao nível de bárbaro + Força.",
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
    id: "frightening-shout",
    name: "Brado Assustador",
    requirements: ["trained:intimidation"],
    effect: {
      action: "movement",
      manaCost: 1,
      range: "short",
      condition: "vulnerable",
      duration: "scene",
    },
    effectDescription:
      "Gasta 1 PM para deixar inimigos em alcance curto vulneráveis até o fim da cena.",
  },
  {
    id: "brutal-critical",
    name: "Crítico Brutal",
    requirements: ["class-level:6"],
    effect: { meleeAndThrownCriticalMultiplier: 1 },
    effectDescription:
      "Aumenta em +1 o multiplicador de crítico com armas corpo a corpo e de arremesso.",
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
    id: "unbreakable-spirit",
    name: "Espírito Inquebrável",
    requirements: ["power:bronze-soul"],
    effect: { ragePreventsUnconsciousnessAtZero: true },
    effectDescription:
      "Durante a Fúria, não fica inconsciente ao chegar a 0 PV ou menos; ainda morre ao atingir metade dos PV máximos em negativo.",
  },
  {
    id: "powerful-blow",
    name: "Golpe Poderoso",
    requirements: [],
    effect: { manaCost: 1, extraWeaponDamageDie: 1 },
    effectDescription:
      "Ao acertar ataque corpo a corpo ou de arremesso, gasta 1 PM para causar um dado extra de dano da arma.",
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
    id: "reckless-charge",
    name: "Investida Imprudente",
    requirements: [],
    effect: { chargeDefensePenalty: -5, extraDamage: "1d12" },
    effectDescription:
      "Ao investir, pode aumentar a penalidade na Defesa para –5 e causar +1d12 de dano.",
  },
  {
    id: "iron-skin",
    name: "Pele de Ferro",
    requirements: [],
    effect: { defenseBonus: 4, noHeavyArmor: true },
    effectDescription:
      "Recebe +4 na Defesa se não estiver usando armadura pesada.",
  },
  {
    id: "steel-skin",
    name: "Pele de Aço",
    requirements: ["power:iron-skin", "class-level:8"],
    effect: { ironSkinDefenseBonus: 8 },
    effectDescription: "Aumenta para +8 o bônus de Defesa de Pele de Ferro.",
  },
  {
    id: "enemy-blood",
    name: "Sangue dos Inimigos",
    requirements: [],
    effect: {
      rageCriticalOrDefeatStackingBonus: 1,
      maximum: "class-level",
      appliesTo: ["attack", "damage"],
    },
    effectDescription:
      "Durante a Fúria, críticos ou reduzir inimigo a 0 PV concedem +1 cumulativo em ataques e dano, limitado ao nível.",
  },
  {
    id: "superstition",
    name: "Superstição",
    requirements: [],
    effect: { magicResistance: 5 },
    effectDescription: "Recebe resistência a magia +5.",
  },
  {
    id: "spirit-totem",
    name: "Totem Espiritual",
    requirements: ["attribute:wisdom:1", "class-level:4"],
    effect: {
      manaBonus: "wisdom",
      learnTotemSpell: true,
      castWhileRaging: true,
    },
    effectDescription:
      "Soma Sabedoria aos PM e aprende a magia do animal totêmico escolhido, podendo conjurá-la durante a Fúria.",
  },
  {
    id: "uncanny-dodge",
    name: "Esquiva Sobrenatural",
    requirements: [],
    effect: { cannotBeSurprised: true },
    effectDescription: "Nunca fica surpreendido.",
  },
  {
    id: "indomitable-strength",
    name: "Força Indomável",
    requirements: [],
    effect: {
      manaCost: 1,
      addClassLevelToCheck: ["strength", "athletics"],
      canUseAfterRoll: true,
    },
    effectDescription:
      "Gasta 1 PM para somar o nível de bárbaro a um teste de Força ou Atletismo, após rolar e antes do resultado ser declarado.",
  },
  {
    id: "frenzy",
    name: "Frenesi",
    requirements: [],
    effect: {
      oncePerRound: true,
      whileRaging: true,
      manaCost: 2,
      extraMeleeOrThrownAttack: 1,
    },
    effectDescription:
      "Uma vez por rodada durante a Fúria, gasta 2 PM ao agredir para fazer um ataque adicional.",
  },
  {
    id: "savanna-rage",
    name: "Fúria da Savana",
    requirements: [],
    effect: { movementBonus: 3, rageBonusesApplyToThrownWeapons: true },
    effectDescription:
      "Aumenta o deslocamento em 3 m e aplica os bônus da Fúria também a armas de arremesso.",
  },
  {
    id: "raging-fury",
    name: "Fúria Raivosa",
    requirements: [],
    effect: { manaCost: 1, extendRageWhenNoHostileEffect: true },
    effectDescription:
      "Paga 1 PM para manter a Fúria por mais uma rodada quando ela terminaria por falta de ataque ou efeito hostil.",
  },
  {
    id: "primal-vigor",
    name: "Vigor Primal",
    requirements: [],
    effect: {
      action: "movement",
      manaLimit: "constitution",
      healingPerMana: "1d12",
    },
    effectDescription:
      "Gasta uma ação de movimento e até uma quantidade de PM igual à Constituição para recuperar 1d12 PV por PM.",
  },
];

export type BarbarianTotem = {
  name: string;
  // Id da magia que o totem concede.
  spell: string;
  spellEnhancementsUseDruidLevel?: boolean;
};

export const barbarianTotems: Readonly<Record<string, BarbarianTotem>> =
  Object.freeze({
    owl: { name: "Coruja", spell: "orientacao" },
    raven: { name: "Corvo", spell: "visao-mistica" },
    falcon: { name: "Falcão", spell: "detectar-ameacas" },
    griffin: { name: "Grifo", spell: "primor-atletico" },
    wolf: { name: "Lobo", spell: "concentracao-de-combate" },
    fox: { name: "Raposa", spell: "imagem-espelhada" },
    turtle: { name: "Tartaruga", spell: "armadura-arcana" },
    bear: {
      name: "Urso",
      spell: "vitalidade-fantasma",
      spellEnhancementsUseDruidLevel: true,
    },
  });

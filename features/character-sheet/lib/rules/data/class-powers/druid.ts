import type { CreatureSize } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { ClassPowerEntry } from "./index.ts";

export const druidPowers: ClassPowerEntry[] = [
  {
    id: "spring-aspect",
    name: "Aspecto da Primavera",
    requirements: [],
    effect: {
      learnSpell: {
        school: ["enchantment", "illusion"],
        type: ["arcane", "divine"],
      },
      selectedSpellCostReduction: 1,
      selectedSpellCount: "charisma-minimum-1",
    },
    effectDescription:
      "Aprende uma magia de Encantamento ou Ilusão e escolhe magias em quantidade igual ao Carisma (mínimo 1) que custam –1 PM.",
  },
  {
    id: "summer-aspect",
    name: "Aspecto do Verão",
    requirements: [],
    effect: {
      learnSpell: { school: "transmutation", type: ["arcane", "divine"] },
      weaponFireDamage: "1d6",
      temporaryManaOnHit: 1,
    },
    effectDescription:
      "Aprende uma magia de Transmutação e pode gastar 1 PM para cobrir arma de chamas, causando +1d6 de fogo e gerando 1 PM temporário por acerto, limitado ao nível por cena.",
  },
  {
    id: "winter-aspect",
    name: "Aspecto do Inverno",
    requirements: [],
    effect: {
      learnSpell: {
        school: ["conjuration", "evocation"],
        type: ["arcane", "divine"],
      },
      coldResistance: 5,
      coldSpellDamagePerDie: 1,
    },
    effectDescription:
      "Aprende uma magia de Convocação ou Evocação, recebe resistência a frio 5 e suas magias de dano por frio causam +1 por dado.",
  },
  {
    id: "autumn-aspect",
    name: "Aspecto do Outono",
    requirements: [],
    effect: {
      learnSpell: { school: "necromancy", type: ["arcane", "divine"] },
      enemySavingThrowPenalty: 2,
      range: "short",
      duration: "until-next-turn",
    },
    effectDescription:
      "Aprende uma magia de Necromancia e pode gastar 1 PM para impor –2 nos testes de resistência de inimigos em alcance curto até o início do próximo turno.",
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
    id: "animal-companion",
    name: "Companheiro Animal",
    requirements: [],
    repeatable: true,
    effect: { companion: "beginner", differentTypesRequired: true },
    effectDescription:
      "Recebe um parceiro animal iniciante; pode escolher novamente para companheiros diferentes, respeitando o limite de parceiros.",
  },
  {
    id: "magical-animal-companion",
    name: "Companheiro Animal Mágico",
    requirements: ["power:animal-companion", "class-level:8"],
    effect: {
      addCompanionType: true,
      types: ["adept", "destroyer", "spellcaster", "doctor"],
    },
    effectDescription: "Adiciona um segundo tipo a um companheiro animal.",
  },
  {
    id: "improved-animal-companion",
    name: "Companheiro Animal Aprimorado",
    requirements: ["power:animal-companion", "class-level:6"],
    effect: { addCompanionType: true },
    effectDescription: "Adiciona um segundo tipo a um companheiro animal.",
  },
  {
    id: "legendary-animal-companion",
    name: "Companheiro Animal Lendário",
    requirements: ["power:animal-companion", "class-level:18"],
    effect: { doubleOriginalTypeBonuses: true },
    effectDescription:
      "Dobra os bônus concedidos pelo tipo original de um companheiro animal.",
  },
  {
    id: "heart-of-wild",
    name: "Coração da Selva",
    requirements: [],
    effect: { poisonSaveDc: 2, poisonDamagePerDie: 1 },
    effectDescription:
      "Aumenta em +2 a CD para resistir a seus venenos e em +1 a perda de vida por dado desses efeitos.",
  },
  {
    id: "equinox-spirit",
    name: "Espírito dos Equinócios",
    requirements: [
      "power:spring-aspect",
      "power:autumn-aspect",
      "class-level:10",
    ],
    effect: { manaCost: 4, rerollDieResults: [1], duration: "scene" },
    effectDescription:
      "Gasta 4 PM para poder rolar novamente resultados 1 em dados até o fim da cena.",
  },
  {
    id: "solstice-spirit",
    name: "Espírito dos Solstícios",
    requirements: [
      "power:winter-aspect",
      "power:summer-aspect",
      "class-level:10",
    ],
    effect: { additionalManaCost: 4, maximizeVariableNumericalEffects: true },
    effectDescription:
      "Ao lançar magia, pode gastar +4 PM para maximizar seus efeitos numéricos variáveis.",
  },
  {
    id: "cliff-strength",
    name: "Força dos Penhascos",
    requirements: ["class-level:4"],
    effect: {
      fortitudeBonus: 2,
      damageReductionPerMana: 10,
      maximumMana: "wisdom",
    },
    effectDescription:
      "Concede +2 em Fortitude e permite gastar PM até o limite da Sabedoria para reduzir em 10 o dano por PM quando em contato com o solo ou pedra.",
  },
  {
    id: "primal-form",
    name: "Forma Primal",
    requirements: ["class-level:18"],
    effect: { simultaneousWildShapeForms: 2 },
    effectDescription:
      "Permite combinar os benefícios de dois tipos de forma selvagem, sem acumular bônus iguais.",
  },
  {
    id: "wild-shape",
    name: "Forma Selvagem",
    requirements: [],
    effect: {
      action: "full",
      manaCost: 3,
      forms: ["agile", "ferocious", "resistant", "sneaky", "swift"],
      cannotSpeakOrUseItemsOrCastSpells: true,
    },
    effectDescription:
      "Transforma o druida em uma forma animal escolhida, com seus modificadores; impede falar, empunhar itens e lançar magias.",
  },
  {
    id: "improved-wild-shape",
    name: "Forma Selvagem Aprimorada",
    requirements: ["power:wild-shape", "class-level:6"],
    effect: { totalManaCost: 6 },
    effectDescription:
      "Permite assumir uma forma selvagem aprimorada por custo total de 6 PM.",
  },
  {
    id: "superior-wild-shape",
    name: "Forma Selvagem Superior",
    requirements: ["power:improved-wild-shape", "class-level:12"],
    effect: { totalManaCost: 10 },
    effectDescription:
      "Permite assumir uma forma selvagem superior por custo total de 10 PM.",
  },
  {
    id: "prairie-freedom",
    name: "Liberdade da Pradaria",
    requirements: [],
    effect: {
      reflexesBonus: 2,
      outdoorSpellRangeStepIncrease: 1,
      manaCost: 1,
    },
    effectDescription:
      "Concede +2 em Reflexos e, ao lançar magia ao ar livre, pode gastar 1 PM para aumentar o alcance em uma categoria.",
  },
  {
    id: "natural-magic",
    name: "Magia Natural",
    requirements: ["power:wild-shape"],
    effect: {
      castSpellsWhileWildShaped: true,
      useCatalystsAndEsotericsWhileWildShaped: true,
    },
    effectDescription:
      "Permite lançar magias e empunhar catalisadores e itens esotéricos em forma selvagem.",
  },
  {
    id: "sharp-fangs",
    name: "Presas Afiadas",
    requirements: [],
    effect: { naturalWeaponThreatRangeBonus: 2 },
    effectDescription: "Aumenta em +2 a margem de ameaça das armas naturais.",
  },
  {
    id: "nature-secrets",
    name: "Segredos da Natureza",
    requirements: [],
    repeatable: true,
    effect: { additionalKnownSpells: 2, schoolsMustBeSelected: true },
    effectDescription:
      "Aprende duas magias de escolas que possa usar, arcanas ou divinas; pode ser escolhido várias vezes.",
  },
  {
    id: "lake-tranquility",
    name: "Tranquilidade dos Lagos",
    requirements: [],
    effect: {
      willBonus: 2,
      rerollSavingThrow: true,
      manaCost: 1,
      requiresWaterContainer: true,
      frequency: "once-per-round",
    },
    effectDescription:
      "Concede +2 em Vontade; com recipiente de água, uma vez por rodada pode gastar 1 PM para rolar novamente um teste de resistência.",
  },
];

export type AnimalCompanionType = {
  name: string;
  examples: string[];
  role: string;
};

export const druidAnimalCompanionTypes: Readonly<
  Record<string, AnimalCompanionType>
> = Object.freeze({
  helper: {
    name: "Ajudante",
    examples: ["Corvo", "Macaco", "Raposa"],
    role: "agile-or-clever",
  },
  assassin: {
    name: "Assassino",
    examples: ["Lince", "Onça"],
    role: "predator",
  },
  shooter: {
    name: "Atirador",
    examples: ["Águia", "Falcão"],
    role: "ranged-dive-attacker",
  },
  combatant: {
    name: "Combatente",
    examples: ["Cão de guerra", "Lobo"],
    role: "melee-combat",
  },
  strong: {
    name: "Fortão",
    examples: ["Crocodilo", "Javali", "Leão", "Lobo"],
    role: "strong-melee-combat",
  },
  guardian: {
    name: "Guardião",
    examples: ["Alce", "Cão", "Coruja", "Tartaruga", "Urso"],
    role: "heavy-or-alert",
  },
  tracker: {
    name: "Perseguidor",
    examples: ["Gambá", "Sabujo"],
    role: "scent-tracker",
  },
  mount: {
    name: "Montaria",
    examples: ["Cavalo", "Pônei", "Trobo"],
    role: "mount",
  },
});

type WildShapeEffects = {
  strength?: number;
  dexterity?: number;
  defense?: number;
  damageReduction?: number;
  naturalWeapons?: number;
  damage?: string;
  threatRange?: number;
  dualAttackPenalty?: number;
  size?: CreatureSize;
  stealthBonus?: number;
  stealthPenalty?: number;
  maneuverBonus?: number;
  maneuverPenalty?: number;
  movementBonus?: number;
  flight?: number;
  // Deslocamentos à escolha da forma veloz.
  movementOptions?: Record<string, number>;
};

export type WildShapeTier = "basic" | "improved" | "superior";

export type WildShapeForm = { name: string } & Record<
  WildShapeTier,
  WildShapeEffects
>;

export const druidWildShapeForms: Readonly<Record<string, WildShapeForm>> =
  Object.freeze({
    agile: {
      name: "Ágil",
      basic: {
        dexterity: 2,
        naturalWeapons: 2,
        damage: "1d6",
        threatRange: 19,
        dualAttackPenalty: -2,
      },
      improved: {
        dexterity: 4,
        movementBonus: 3,
        naturalWeapons: 2,
        damage: "1d8",
        threatRange: 19,
        dualAttackPenalty: -2,
        size: "large",
        stealthPenalty: -2,
        maneuverBonus: 2,
      },
      superior: {
        dexterity: 6,
        movementBonus: 6,
        naturalWeapons: 2,
        damage: "1d10",
        threatRange: 19,
        dualAttackPenalty: -2,
        size: "large",
        stealthPenalty: -2,
        maneuverBonus: 2,
      },
    },
    ferocious: {
      name: "Feroz",
      basic: { strength: 3, defense: 2, naturalWeapons: 1, damage: "1d8" },
      improved: {
        strength: 5,
        defense: 4,
        naturalWeapons: 1,
        damage: "2d6",
        size: "large",
        stealthPenalty: -2,
        maneuverBonus: 2,
      },
      superior: {
        strength: 10,
        defense: 6,
        naturalWeapons: 1,
        damage: "4d6",
        size: "huge",
        stealthPenalty: -5,
        maneuverBonus: 5,
      },
    },
    resistant: {
      name: "Resistente",
      basic: {
        defense: 5,
        damageReduction: 5,
        naturalWeapons: 1,
        damage: "1d6",
      },
      improved: {
        strength: 3,
        defense: 8,
        damageReduction: 8,
        naturalWeapons: 1,
        damage: "1d8",
        size: "large",
        stealthPenalty: -2,
        maneuverBonus: 2,
      },
      superior: {
        strength: 5,
        defense: 10,
        damageReduction: 10,
        naturalWeapons: 1,
        damage: "2d6",
        size: "huge",
        stealthPenalty: -5,
        maneuverBonus: 5,
      },
    },
    sneaky: {
      name: "Sorrateira",
      basic: {
        dexterity: 2,
        naturalWeapons: 1,
        damage: "1d4",
        size: "small",
        stealthBonus: 2,
        maneuverPenalty: -2,
      },
      improved: {
        dexterity: 4,
        size: "tiny",
        stealthBonus: 5,
        maneuverPenalty: -5,
      },
      superior: {
        dexterity: 6,
        flight: 18,
        size: "tiny",
        stealthBonus: 5,
        maneuverPenalty: -5,
      },
    },
    swift: {
      name: "Veloz",
      basic: {
        dexterity: 2,
        naturalWeapons: 1,
        damage: "1d6",
        movementOptions: { land: 15, climb: 9, swim: 9 },
      },
      improved: {
        dexterity: 4,
        naturalWeapons: 1,
        damage: "1d6",
        movementOptions: { land: 18, climb: 12, swim: 12 },
      },
      superior: {
        dexterity: 6,
        naturalWeapons: 1,
        damage: "1d6",
        movementOptions: { swim: 18, flight: 24 },
      },
    },
  });

import type { SourceId } from "./sources.ts";
import { heroesOfArtonItemImprovements } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/item-improvements.ts";
import { godsOfArtonItemImprovements } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/item-improvements.ts";
import { threatsOfArtonItemImprovements } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/item-improvements.ts";

export type ItemImprovement = {
  id: string;
  name: string;
  source?: SourceId;
  sourcePage?: number;
  categories: string[];
  effect: Record<string, string | number | boolean>;
  effectDescription: string;
  requires?: string[];
  requiresAnyOf?: string[];
  requiresAnyOtherImprovement?: boolean;
  requiresHeavyArmor?: boolean;
  requiresSkillModifyingItem?: boolean;
  incompatible?: string[];
};

export const superiorItemPriceIncreases: Readonly<Record<number, number>> =
  Object.freeze({
    1: 300,
    2: 3000,
    3: 9000,
    4: 18000,
  });

export const superiorItemDifficultyIncreases: Readonly<Record<number, number>> =
  Object.freeze({
    1: 5,
    2: 10,
    3: 15,
    4: 20,
  });

const baseItemImprovements: ItemImprovement[] = [
  {
    id: "adjusted",
    name: "Ajustada",
    categories: ["armor", "shield"],
    effect: { armorPenalty: 1 },
    effectDescription: "Reduz a penalidade de armadura em 1.",
  },
  {
    id: "improved",
    name: "Aprimorado",
    categories: ["tool", "clothing"],
    requiresSkillModifyingItem: true,
    effect: { skillBonus: 1, increasesExistingBonus: true },
    effectDescription:
      "Concede +1 na perícia que o item modifica ou aumenta em +1 o bônus que ele já fornece.",
  },
  {
    id: "atrocious",
    name: "Atroz",
    categories: ["weapon"],
    requires: ["cruel"],
    effect: { damageBonus: 2 },
    effectDescription: "Concede +2 nas rolagens de dano.",
  },
  {
    id: "gold-plated",
    name: "Banhado a Ouro",
    categories: ["any"],
    effect: { diplomacyBonus: 2, mayAttractThieves: true },
    effectDescription:
      "Concede +2 em Diplomacia; o mestre pode converter em penalidade contra quem despreza ostentação. Pode atrair ladrões.",
  },
  {
    id: "mana-channeler",
    name: "Canalizador",
    categories: ["esoteric"],
    effect: { spellManaLimit: 1 },
    effectDescription: "Aumenta em 1 o limite de PM gastos em magias.",
  },
  {
    id: "accurate",
    name: "Certeira",
    categories: ["weapon"],
    effect: { attackBonus: 1 },
    effectDescription: "Concede +1 nos testes de ataque.",
  },
  {
    id: "gem-studded",
    name: "Cravejado de Gemas",
    categories: ["any"],
    effect: { deceptionBonus: 2, mayAttractThieves: true },
    effectDescription: "Concede +2 em Enganação e pode atrair ladrões.",
  },
  {
    id: "cruel",
    name: "Cruel",
    categories: ["weapon"],
    effect: { damageBonus: 1 },
    effectDescription: "Concede +1 nas rolagens de dano.",
  },
  {
    id: "delicate",
    name: "Delicada",
    categories: ["armor"],
    requiresHeavyArmor: true,
    incompatible: ["reinforced"],
    effect: { dexterityDefenseLimit: 1 },
    effectDescription:
      "Permite aplicar 1 ponto de Destreza (ou atributo substituto) na Defesa; exige armadura pesada.",
  },
  {
    id: "discreet",
    name: "Discreto",
    incompatible: ["crested"],
    categories: ["weapon", "armor", "shield", "tool", "clothing", "esoteric"],
    effect: {
      spaces: -1,
      minimumSpaces: 1,
      thieveryBonusToHide: 5,
      canDisguiseAsInnocuousItem: true,
      canBeTelescopic: true,
    },
    effectDescription:
      "Pode ser disfarçado como item inócuo ou ser telescópico; ocupa –1 espaço (mínimo 1) e concede +5 para ocultar.",
  },
  {
    id: "energetic",
    name: "Energético",
    categories: ["esoteric"],
    effect: { spellDamageDice: "1d6" },
    effectDescription:
      "Acrescenta 1d6 de dano do mesmo tipo às magias que causam dano.",
  },
  {
    id: "balanced",
    name: "Equilibrada",
    categories: ["weapon"],
    effect: { maneuverBonus: 2 },
    effectDescription: "Concede +2 em testes de manobras.",
  },
  {
    id: "spiked-armor",
    name: "Espinhosa",
    categories: ["armor"],
    effect: { grappleDamage: "strength" },
    effectDescription:
      "Causa dano de perfuração igual à Força ao agarrar ou ser agarrado e no início dos turnos enquanto a manobra durar.",
  },
  {
    id: "spiked-shield",
    name: "Espinhoso",
    categories: ["shield"],
    effect: { shieldDamageStep: 1 },
    effectDescription: "Aumenta em um passo o dano de ataques com escudo.",
  },
  {
    id: "weapon-harmonized",
    name: "Harmonizada",
    categories: ["weapon"],
    requiresAnyOtherImprovement: true,
    effect: { attackAbilityManaCost: -1 },
    effectDescription:
      "Reduz em 1 PM o custo de uma habilidade escolhida ativada em um ataque ou ao agredir.",
  },
  {
    id: "esoteric-harmonized",
    name: "Harmonizado",
    categories: ["esoteric"],
    effect: {
      selectedSpellManaCost: -1,
      changeSpellRitualDays: 1,
      changeSpellRitualCost: 100,
    },
    effectDescription:
      "Reduz em 1 PM o custo de uma magia escolhida; é possível trocar a magia com um ritual de um dia e T$ 100 em ingredientes.",
  },
  {
    id: "alchemical-injection",
    name: "Injeção Alquímica",
    categories: ["weapon"],
    effect: { alchemicalDoses: 2, rechargeAction: "full" },
    effectDescription:
      "Armazena duas doses de preparado alquímico ou água benta, liberando uma carga automaticamente em um acerto. Recarregar exige uma ação completa e o gasto dos itens utilizados.",
  },
  {
    id: "macabre",
    name: "Macabro",
    categories: ["weapon", "armor", "shield", "tool", "clothing", "esoteric"],
    effect: { intimidationBonus: 2, diplomacyPenalty: 2 },
    effectDescription: "Concede +2 em Intimidação e impõe –2 em Diplomacia.",
  },
  {
    id: "massive",
    name: "Maciça",
    categories: ["weapon"],
    incompatible: ["precise"],
    effect: { criticalMultiplier: 1 },
    effectDescription: "Aumenta o multiplicador de crítico em 1.",
  },
  {
    id: "special-material",
    name: "Material Especial",
    categories: ["weapon", "armor", "shield", "esoteric"],
    effect: {},
    effectDescription:
      "Permite fabricar ou banhar o item com um material especial, mediante custo adicional.",
  },
  {
    id: "telescopic-sight",
    name: "Mira Telescópica",
    categories: ["weapon"],
    effect: { rangeStep: 1, sneakAttackRange: "medium" },
    effectDescription:
      "Aumenta o alcance da arma em uma categoria e o alcance do Ataque Furtivo para médio; aplicável a armas de disparo, exceto fundas.",
  },
  {
    id: "powerful",
    name: "Poderoso",
    categories: ["esoteric"],
    effect: { spellSaveDc: 1 },
    effectDescription: "Aumenta em +1 a CD para resistir às magias.",
  },
  {
    id: "polished",
    name: "Polida",
    categories: ["armor", "shield"],
    effect: { firstRoundDefense: 5, requiresIllumination: true },
    effectDescription:
      "Em ambiente iluminado, concede +5 na Defesa apenas na primeira rodada.",
  },
  {
    id: "precise",
    name: "Precisa",
    categories: ["weapon"],
    incompatible: ["massive"],
    effect: { threatRange: 1 },
    effectDescription: "Aumenta a margem de ameaça em 1.",
  },
  {
    id: "pungent",
    name: "Pungente",
    categories: ["weapon"],
    requires: ["accurate"],
    effect: { attackBonus: 2 },
    effectDescription: "Concede +2 nos testes de ataque; exige Certeira.",
  },
  {
    id: "reinforced",
    name: "Reforçada",
    categories: ["armor", "shield"],
    incompatible: ["delicate"],
    effect: { defenseBonus: 1, armorPenalty: 1 },
    effectDescription:
      "Aumenta em 1 o bônus de Defesa e em 1 a penalidade de armadura.",
  },
  {
    id: "sealed",
    name: "Selada",
    categories: ["armor"],
    requiresHeavyArmor: true,
    effect: { savingThrowBonus: 1 },
    effectDescription:
      "Concede +1 nos testes de resistência; exige armadura pesada.",
  },
  {
    id: "custom-fit",
    name: "Sob Medida",
    categories: ["armor", "shield"],
    requires: ["adjusted"],
    effect: { armorPenalty: 2 },
    effectDescription:
      "Reduz em 2 a penalidade de armadura para o usuário específico; exige Ajustada.",
  },
  {
    id: "vigilant",
    name: "Vigilante",
    categories: ["esoteric"],
    effect: { defenseBonus: 2 },
    effectDescription: "Concede +2 na Defesa.",
  },
];

export const itemImprovements: readonly ItemImprovement[] = Object.freeze([
  ...baseItemImprovements,
  ...threatsOfArtonItemImprovements,
  ...godsOfArtonItemImprovements,
  ...heroesOfArtonItemImprovements,
]);

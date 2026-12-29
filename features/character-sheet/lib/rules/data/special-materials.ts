import { threatsOfArtonSpecialMaterials } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/special-materials.ts";
import { SOURCE_BASE_BOOK, type SourceId } from "./sources.ts";

export type SpecialMaterial = {
  id: string;
  source: SourceId;
  sourcePage?: number;
  name: string;
  // `null`: o material não serve para esse tipo de item.
  additionalPrice: Readonly<
    Record<
      "weapon" | "lightArmor" | "heavyArmor" | "shield" | "esoteric",
      number | null
    >
  >;
  effect: {
    weapon?: string;
    armor?: string;
    shield?: string;
    esoteric: string;
    any?: string;
  };
  compatibleWeaponIds?: string[];
  compatibleShieldIds?: string[];
  rare?: boolean;
};

const baseSpecialMaterials: SpecialMaterial[] = [
  {
    id: "ruby-steel",
    source: SOURCE_BASE_BOOK,
    name: "Aço-rubi",
    additionalPrice: {
      weapon: 6000,
      lightArmor: 3000,
      heavyArmor: 6000,
      shield: 3000,
      esoteric: 6000,
    },
    effect: {
      weapon:
        "Ignora 10 pontos de redução de dano e a imunidade a crítico de lefeu.",
      armor:
        "Armaduras leves e escudos: 25% de chance; armaduras pesadas: 50% de chance de ignorar dano extra de críticos e ataques furtivos.",
      esoteric:
        "Magias que causam dano ignoram 10 pontos de redução de dano e imunidades a dano de lefeu.",
    },
  },
  {
    id: "adamant",
    source: SOURCE_BASE_BOOK,
    name: "Adamante",
    additionalPrice: {
      weapon: 3000,
      lightArmor: 6000,
      heavyArmor: 18000,
      shield: 6000,
      esoteric: 3000,
    },
    effect: {
      weapon: "Aumenta o dano em um passo.",
      armor:
        "RD 2 para armaduras leves e escudos; RD 5 para armaduras pesadas.",
      esoteric:
        "Ao pagar +1 PM em uma magia que causa dano, permite rolar novamente resultados 1 no dano.",
    },
  },
  {
    id: "eternal-ice",
    source: SOURCE_BASE_BOOK,
    name: "Gelo eterno",
    additionalPrice: {
      weapon: 600,
      lightArmor: 1500,
      heavyArmor: 3000,
      shield: 1500,
      esoteric: 3000,
    },
    effect: {
      weapon: "+2 pontos de dano por frio.",
      armor:
        "Redução de dano de fogo 5 para armaduras leves e escudos; 10 para armaduras pesadas.",
      esoteric:
        "Magias de frio que causam dano permitem rolar novamente resultados 1 no dano.",
    },
  },
  {
    id: "tollon-wood",
    source: SOURCE_BASE_BOOK,
    name: "Madeira Tollon",
    additionalPrice: {
      weapon: 1500,
      lightArmor: null,
      heavyArmor: null,
      shield: 1500,
      esoteric: 1500,
    },
    compatibleWeaponIds: [
      "shortbow",
      "longbow",
      "quarterstaff",
      "club",
      "spear",
      "pike",
      "greatclub",
    ],
    compatibleShieldIds: ["light-shield"],
    effect: {
      weapon:
        "Conta como mágica para superar redução de dano e reduz em 1 PM o custo de habilidades ativadas em ataques ou ao agredir.",
      shield: "Concede resistência a magia +2.",
      esoteric: "Concede resistência a magia +2.",
    },
  },
  {
    id: "red-matter",
    source: SOURCE_BASE_BOOK,
    name: "Matéria Vermelha",
    additionalPrice: {
      weapon: 1500,
      lightArmor: 6000,
      heavyArmor: 18000,
      shield: 6000,
      esoteric: 3000,
    },
    effect: {
      weapon:
        "+1d6 de dano; o usuário perde 1 PV por acerto. Lefou e lefeu são imunes aos dois efeitos.",
      any: "Impõe –2 em testes de perícias baseadas em Carisma, exceto Intimidação.",
      armor:
        "Escudos e armaduras leves: 10% de chance de falha; armaduras pesadas: 25%. Lefeu ignoram este efeito.",
      esoteric:
        "Você e todos os inimigos em alcance curto sofrem –2 em testes de resistência contra efeitos mágicos.",
    },
  },
  {
    id: "mithral",
    source: SOURCE_BASE_BOOK,
    name: "Mitral",
    additionalPrice: {
      weapon: 1500,
      lightArmor: 1500,
      heavyArmor: 12000,
      shield: 1500,
      esoteric: 3000,
    },
    effect: {
      any: "Reduz o espaço ocupado pelo item em 1 (mínimo 1).",
      weapon: "Aumenta a margem de ameaça em 1.",
      armor:
        "Reduz a penalidade de armadura em 2; armaduras pesadas permitem aplicar até 2 pontos de Destreza na Defesa.",
      esoteric: "Ao pagar +2 PM em uma magia, aumenta sua CD em +2.",
    },
  },
];

export const specialMaterials: readonly SpecialMaterial[] = Object.freeze([
  ...baseSpecialMaterials,
  ...threatsOfArtonSpecialMaterials,
]);

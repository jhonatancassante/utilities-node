import type { Armor } from "@/features/character-sheet/lib/rules/data/armors.ts";
import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Novas armaduras e escudos (Tabela 3-2, p. 395 do livro).
export const threatsOfArtonArmors: readonly Armor[] = Object.freeze<Armor[]>([
  {
    id: "bone-armor",
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage: 395,
    name: "Armadura de ossos",
    category: "light",
    price: 120,
    defenseBonus: 3,
    armorPenalty: -2,
    spaces: 2,
    skillBonuses: { intimidation: 1 },
    effect:
      "+1 em Intimidação e na CD de seus efeitos de medo (cumulativo com a melhoria macabra).",
  },
  {
    id: "spider-silk-vest",
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage: 395,
    name: "Veste de teia de aranha",
    category: "light",
    price: 3000,
    defenseBonus: 4,
    armorPenalty: 0,
    spaces: 2,
    skillBonuses: { stealth: 5 },
    cannotHaveSpecialMaterial: true,
    effect: "+5 em Furtividade. Não pode receber a melhoria material especial.",
  },
  {
    id: "chitin-armor",
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage: 395,
    name: "Armadura de quitina",
    category: "heavy",
    price: 350,
    defenseBonus: 7,
    armorPenalty: -3,
    spaces: 5,
    ignoresMovementPenalty: true,
    effect:
      "Mesmo sendo uma armadura pesada, não reduz o deslocamento de quem a veste.",
  },
  {
    id: "leather-shield",
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage: 395,
    name: "Escudo de couro",
    category: "shield",
    price: 3,
    defenseBonus: 1,
    armorPenalty: -1,
    spaces: 1,
    effect:
      "Contra ataques à distância, o bônus na Defesa aumenta em +2. É leve demais para ser usado como arma.",
  },
]);

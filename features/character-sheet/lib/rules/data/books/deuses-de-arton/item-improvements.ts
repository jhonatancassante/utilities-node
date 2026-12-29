import type { ItemImprovement } from "@/features/character-sheet/lib/rules/data/item-improvements.ts";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Melhorias religiosas de itens superiores (Tabela 1-4, p. 54 do livro).
const RELIGIOUS_CATEGORIES = ["armor", "shield", "tool", "clothing"];

export const godsOfArtonItemImprovements: readonly ItemImprovement[] =
  Object.freeze<ItemImprovement[]>([
    {
      id: "canonical",
      source: SOURCE_GODS_OF_ARTON,
      sourcePage: 54,
      name: "Canônico",
      categories: ["weapon", ...RELIGIOUS_CATEGORIES],
      effect: { devoteeAbilityDcBonus: 1 },
      effectDescription:
        "O item tem inscrições sagradas de uma divindade específica. Se você for devoto dela, a CD de suas habilidades mágicas aumenta em +1.",
    },
    {
      id: "conduit",
      source: SOURCE_GODS_OF_ARTON,
      sourcePage: 54,
      name: "Conduíte",
      categories: ["weapon"],
      effect: { blessWeaponCostReduction: 1 },
      effectDescription:
        "A empunhadura leva um objeto minúsculo de significado religioso: o custo de usar Abençoar Arma nela diminui em –1 PM.",
    },
    {
      id: "devoted",
      source: SOURCE_GODS_OF_ARTON,
      sourcePage: 54,
      name: "Devotado",
      categories: ["weapon", ...RELIGIOUS_CATEGORIES],
      requires: ["inscribed"],
      effect: { grantedPowerCostReduction: 1 },
      effectDescription:
        "Banhado em água abençoada e sintonizado com o usuário: escolha um poder concedido com custo em PM, que diminui em –1 PM. Exige Inscrito.",
    },
    {
      id: "diligent",
      source: SOURCE_GODS_OF_ARTON,
      sourcePage: 54,
      name: "Diligente",
      categories: RELIGIOUS_CATEGORIES,
      effect: { combatPrayerCostReduction: 1 },
      effectDescription:
        "Decorado com símbolos de combate ou proteção: reduz em –1 PM o custo do poder Prece de Combate.",
    },
    {
      id: "inscribed",
      source: SOURCE_GODS_OF_ARTON,
      sourcePage: 54,
      name: "Inscrito",
      categories: RELIGIOUS_CATEGORIES,
      effect: { countsAsHolySymbol: true },
      effectDescription:
        "Tem inscrições religiosas de uma divindade e conta como símbolo sagrado dela (inclusive com o bônus de +1 em testes de resistência).",
    },
  ]);

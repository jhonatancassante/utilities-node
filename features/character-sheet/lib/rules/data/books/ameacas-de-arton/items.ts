import type {
  EquipmentItem,
  ItemRow,
} from "@/features/character-sheet/lib/rules/data/items.ts";
import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";
import { threatsOfArtonItemEffects } from "./item-effects.ts";

// Novos itens gerais (Tabela 3-3, pp. 396–398 do livro).
// [id, nome, categoria, preço, espaços, página]
const threatsOfArtonItemRows: ItemRow[] = [
  // Alimentação
  ["algravia", "Algravia", "food", 3, null, 397],
  ["canceronte-banquet", "Banquete de canceronte", "food", 36, null, 397],
  ["coc-au-triz", "Coc-au-triz", "food", 54, null, 397],
  ["serpent-stew", "Cozido de serpe", "food", 12, null, 397],
  ["gorlogg-stew", "Gorlogg ensopado", "food", 6, null, 398],
  ["monstrous-omelet", "Omelete monstruosa", "food", 3, null, 398],
  ["kraken-sashimi", "Sashimi de kraken", "food", 60, null, 398],
  // Animais
  ["bulette", "Bulette", "animal", 500, null, 399],
  ["capybara", "Capivara", "animal", 60, null, 399],
  ["desert-steed", "Corcel do deserto", "animal", 150, null, 399],
  ["dromedary", "Dromedário", "animal", 75, null, 399],
  ["elephant", "Elefante", "animal", 1500, null, 399],
  ["hyena", "Hiena", "animal", 220, null, 399],
  ["lion", "Leão", "animal", 800, null, 399],
  ["rhinoceros", "Rinoceronte", "animal", 600, null, 399],
  ["brown-bear", "Urso pardo", "animal", 300, null, 399],
  // Equipamento de aventura
  ["voice-box", "Caixa de voz", "adventure", 50, 1, 396],
  ["web-rope", "Corda de teia", "adventure", 100, 1, 396],
  ["wisphago-tooth", "Dente de wisphago", "adventure", 100, 1, 396],
  // Esotéricos
  ["solar-ankh", "Ankh solar", "esoteric", 450, 1, 396],
  ["war-tome", "Tomo de guerra", "esoteric", 300, 1, 396],
  ["rancor-tome", "Tomo do rancor", "esoteric", 750, 1, 396],
  // Alquímicos: preparados
  [
    "drogadora-balm",
    "Bálsamo de drogadora",
    "alchemical-preparation",
    60,
    0.5,
    396,
  ],
  ["smoke-bomb", "Bomba de fumaça", "alchemical-preparation", 15, 0.5, 396],
  [
    "chimeric-elixir",
    "Elixir quimérico",
    "alchemical-preparation",
    120,
    0.5,
    396,
  ],
  ["elemental-ether", "Éter elemental", "alchemical-preparation", 60, 0.5, 396],
  ["rotting-bait", "Isca putrefata", "alchemical-preparation", 60, 0.5, 397],
  ["stone-tear", "Lágrima pétrea", "alchemical-preparation", 30, 0.5, 397],
  ["whale-oil", "Óleo de baleia", "alchemical-preparation", 30, 0.5, 397],
  ["beetle-oil", "Óleo de besouro", "alchemical-preparation", 50, 0.5, 397],
  ["blue-powder", "Pó azul", "alchemical-preparation", 150, 0.5, 397],
  // Alquímicos: catalisadores
  [
    "mineral-corrosive",
    "Corrosivo mineral",
    "alchemical-catalyst",
    150,
    0.5,
    397,
  ],
  ["extreme-ice", "Gelo extremo", "alchemical-catalyst", 150, 0.5, 397],
  ["tongue-piece", "Pedaço de língua", "alchemical-catalyst", 30, 0.5, 397],
  [
    "crystallized-ray",
    "Raio cristalizado",
    "alchemical-catalyst",
    150,
    0.5,
    397,
  ],
  // Alquímicos: venenos
  ["mushroom-spores", "Esporos de cogumelo", "poison", 75, 0.5, 397],
  ["ancient-venom", "Peçonha anciã", "poison", 1800, 0.5, 397],
  ["irritating-venom", "Peçonha irritante", "poison", 10, 0.5, 397],
  ["batrachian-venom", "Veneno batráquio", "poison", 30, 0.5, 397],
  // Vestuário
  ["fierce-claw", "Garra feroz", "clothing", 60, 1, 396],
  ["mantor-cloak", "Manto do mantor", "clothing", 450, 1, 396],
  ["heavy-hooded-cloak", "Manto pesado", "clothing", 10, 1, 396],
  ["sombrero", "Sombreiro", "clothing", 10, 1, 396],
  ["selako-garb", "Traje selako", "clothing", 90, 1, 396],
];

export const threatsOfArtonItems: readonly EquipmentItem[] = Object.freeze(
  threatsOfArtonItemRows.map(
    ([id, name, category, price, spaces, sourcePage]) => ({
      id,
      name,
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage,
      category,
      price,
      spaces,
      ...threatsOfArtonItemEffects[id],
    }),
  ),
);

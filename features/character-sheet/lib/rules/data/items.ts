import { godsOfArtonItems } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/items.ts";
import { divineArtifacts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/artifacts.ts";
import { liturgicalItems } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/liturgical-items.ts";
import { heroesOfArtonItems } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/items.ts";
import { heroesArtifacts } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/artifacts.ts";
import { heroesMagicEsotericsAccessories } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/magic-esoterics-accessories.ts";
import { threatsOfArtonItems } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/items.ts";
import { threatsOfArtonMagicItems } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/magic-items.ts";
import { baseMagicAccessories } from "./base-magic-items.ts";
import {
  baseConsumableMagicItems,
  baseMagicArtifacts,
} from "./base-magic-gear.ts";
import { itemEffects } from "./item-effects.ts";
import type { AttributeModifiers } from "./attributes.ts";
import type { SkillBonuses } from "./skills.ts";
import { SOURCE_BASE_BOOK, type SourceId } from "./sources.ts";

export type EquipmentItem = {
  id: string;
  name: string;
  source: SourceId;
  sourcePage?: number;
  category: string;
  price: number;
  spaces: number | null;
  slot?: "worn" | "held";
  hands?: number;
  effect?: string;
  grade?: string;
  kind?: string;
  deityId?: string;
  requiresDeity?: boolean;
  requiresClassIds?: string[];
  arcaneRobe?: boolean;
  benefitWhenCarried?: boolean;
  armorPenalty?: number;
  defenseGroup?: string;
  capacityBonus?: number;
  manaBonus?: { amount: number; classIds: string[] };
  mana?: number;
  hitPoints?: number;
  devoteeEffects?: ItemBonuses;
} & ItemBonuses;

type ItemBonuses = {
  attributeBonuses?: AttributeModifiers;
  skillBonuses?: SkillBonuses;
  defenseBonus?: number;
  damageReduction?: number;
};

// O que o livro diz de um item além de nome, preço e espaço.
export type ItemEffects = Partial<EquipmentItem>;

// Linha das tabelas de itens dos livros.
export type ItemRow = [
  id: string,
  name: string,
  category: string,
  price: number,
  spaces: number | null,
  sourcePage: number,
];

export const equipmentItems: readonly EquipmentItem[] = Object.freeze([
  ...(
    [
      ["holy-water", "Água benta", "adventure", 10, 0.5],
      ["manacles", "Algemas", "adventure", 15, 1],
      ["grappling-hook", "Arpéu", "adventure", 5, 1],
      ["potion-bandolier", "Bandoleira de poções", "adventure", 20, 1],
      ["tent", "Barraca", "adventure", 10, 1],
      ["rope", "Corda", "adventure", 1, 1],
      ["mirror", "Espelho", "adventure", 10, 1],
      ["lantern", "Lampião", "adventure", 7, 1],
      ["backpack", "Mochila", "adventure", 2, null],
      ["adventurer-backpack", "Mochila de aventureiro", "adventure", 50, null],
      ["oil", "Óleo", "adventure", 0.1, 0.5],
      ["scroll-organizer", "Organizador de pergaminhos", "adventure", 25, 1],
      ["crowbar", "Pé de cabra", "adventure", 2, 1],
      ["bedroll", "Saco de dormir", "adventure", 1, 1],
      ["holy-symbol", "Símbolo sagrado", "adventure", 5, 1],
      ["torch", "Tocha", "adventure", 0.1, 1],
      ["wooden-pole", "Vara de madeira (3m)", "adventure", 0.2, 1],
      ["elven-lute", "Alaúde élfico", "tool", 300, 1],
      ["book-collection", "Coleção de livros", "tool", 75, 1],
      ["travel-equipment", "Equipamento de viagem", "tool", 10, 1],
      ["disguise-kit", "Estojo de disfarces", "tool", 50, 1],
      ["mystic-flute", "Flauta mística", "tool", 150, 1],
      ["lockpicks", "Gazua", "tool", 5, 1],
      ["craft-tools", "Instrumentos de ofício", "tool", 30, 1],
      ["musical-instrument", "Instrumento musical", "tool", 35, 1],
      ["spyglass", "Luneta", "tool", 100, 1],
      ["medicine-kit", "Maleta de medicamentos", "tool", 50, 1],
      ["saddle", "Sela", "tool", 20, 1],
      ["deep-drum", "Tambor das profundezas", "tool", 80, 1],
      ["peasant-rags", "Andrajos de aldeão", "clothing", 1, 1],
      ["bandana", "Bandana", "clothing", 5, 1],
      ["reinforced-boots", "Botas reforçadas", "clothing", 20, 1],
      ["puffy-shirt", "Camisa bufante", "clothing", 25, 1],
      ["flowing-cape", "Capa esvoaçante", "clothing", 25, 1],
      ["heavy-cape", "Capa pesada", "clothing", 15, 1],
      ["long-coat", "Casaco longo", "clothing", 20, 1],
      ["arcane-hat", "Chapéu arcano", "clothing", 50, 1],
      ["helmet-ornament", "Enfeite de elmo", "clothing", 15, 1],
      ["hermit-rags", "Farrapos de ermitão", "clothing", 1, 1],
      ["herb-hat", "Gorro de ervas", "clothing", 75, 1],
      ["kid-gloves", "Luva de pelica", "clothing", 5, 1],
      ["gauntlet", "Manopla", "clothing", 10, 1],
      ["camouflage-cloak", "Manto camuflado", "clothing", 12, 1],
      ["ecclesiastical-cloak", "Manto eclesiástico", "clothing", 20, 1],
      ["mystic-robe", "Robe místico", "clothing", 50, 1],
      ["suede-shoes", "Sapatos de camurça", "clothing", 8, 1],
      ["tabard", "Tabardo", "clothing", 10, 1],
      ["court-attire", "Traje da corte", "clothing", 100, 1],
      ["traveler-clothes", "Traje de viajante", "clothing", 10, null],
      ["silk-robe", "Veste de seda", "clothing", 25, 1],
      ["powder-pouch", "Bolsa de pó", "esoteric", 300, 1],
      ["arcane-staff", "Cajado arcano", "esoteric", 1000, 2],
      ["elemental-scepter", "Cetro elemental", "esoteric", 750, 1],
      ["lich-rib", "Costela de lich", "esoteric", 300, 1],
      ["ent-finger", "Dedo de ente", "esoteric", 200, 1],
      ["iron-glove", "Luva de ferro", "esoteric", 150, 1],
      ["silver-medallion", "Medalhão de prata", "esoteric", 750, 1],
      ["crystal-orb", "Orbe cristalino", "esoteric", 750, 1],
      ["hermetic-tome", "Tomo hermético", "esoteric", 1500, 1],
      ["arcane-wand", "Varinha arcana", "esoteric", 100, 1],
      ["acid", "Ácido", "alchemical-preparation", 10, 0.5],
      [
        "restorative-balm",
        "Bálsamo restaurador",
        "alchemical-preparation",
        10,
        0.5,
      ],
      ["bomb", "Bomba", "alchemical-preparation", 50, 0.5],
      ["cosmetic", "Cosmético", "alchemical-preparation", 30, 0.5],
      ["love-elixir", "Elixir do amor", "alchemical-preparation", 100, 0.5],
      ["mana-essence", "Essência de mana", "alchemical-preparation", 50, 0.5],
      ["alchemical-fire", "Fogo alquímico", "alchemical-preparation", 10, 0.5],
      [
        "disappearance-powder",
        "Pó do desaparecimento",
        "alchemical-preparation",
        100,
        0.5,
      ],
      ["fire-berry", "Baga-de-fogo", "alchemical-catalyst", 30, 0.5],
      ["dragon-tooth", "Dente-de-dragão", "alchemical-catalyst", 45, 0.5],
      ["abyssal-essence", "Essência abissal", "alchemical-catalyst", 150, 0.5],
      ["lilac-lichen", "Líquen lilás", "alchemical-catalyst", 30, 0.5],
      ["purple-moss", "Musgo púrpura", "alchemical-catalyst", 45, 0.5],
      ["monster-bones", "Ossos de monstro", "alchemical-catalyst", 45, 0.5],
      ["crystal-dust", "Pó de cristal", "alchemical-catalyst", 30, 0.5],
      ["chalk-powder", "Pó de giz", "alchemical-catalyst", 30, 0.5],
      ["verdant-branch", "Ramo verdejante", "alchemical-catalyst", 45, 0.5],
      ["salt-bag", "Saco de sal", "alchemical-catalyst", 45, 0.5],
      ["amber-pebble", "Seixo de âmbar", "alchemical-catalyst", 30, 0.5],
      ["graveyard-soil", "Terra de cemitério", "alchemical-catalyst", 30, 0.5],
      ["belladonna", "Beladona", "poison", 1500, 0.5],
      ["sleeping-mist", "Bruma sonolenta", "poison", 150, 0.5],
      ["hemlock", "Cicuta", "poison", 60, 0.5],
      ["shadow-essence", "Essência de sombra", "poison", 100, 0.5],
      ["toxic-mist", "Névoa tóxica", "poison", 30, 0.5],
      ["common-venom", "Peçonha comum", "poison", 15, 0.5],
      ["concentrated-venom", "Peçonha concentrada", "poison", 90, 0.5],
      ["potent-venom", "Peçonha potente", "poison", 600, 0.5],
      ["lich-powder", "Pó de lich", "poison", 3000, 0.5],
      ["nimb-laughter", "Riso de Nimb", "poison", 150, 0.5],
      ["valkarian-potato", "Batata valkariana", "food", 2, 0.5],
      ["hot-gorad", "Gorad quente", "food", 18, 0.5],
      ["yuvalin-pasta", "Macarrão de Yuvalin", "food", 6, 0.5],
      ["adventurer-meal", "Prato do aventureiro", "food", 1, 0.5],
      ["travel-ration", "Ração de viagem (por dia)", "food", 0.5, 0.5],
      ["common-meal", "Refeição comum", "food", 0.3, 0.5],
      ["fish-soup", "Sopa de peixe", "food", 1, 0.5],
      ["saddlebag", "Alforje", "animal-equipment", 30, null],
      ["hunting-dog", "Cão de caça", "animal", 150, null],
      ["horse", "Cavalo", "animal", 75, null],
      ["warhorse", "Cavalo de guerra", "animal", 400, null],
      ["stable-per-day", "Estábulo (por dia)", "service", 0.1, null],
      ["pony", "Pônei", "animal", 5, null],
      ["war-pony", "Pônei de guerra", "animal", 30, null],
      ["trobo", "Trobo", "animal", 60, null],
      ["goblin-balloon", "Balão goblin", "vehicle", 200, null],
      ["cart", "Carroça", "vehicle", 150, null],
      ["carriage", "Carruagem", "vehicle", 500, null],
      ["canoe", "Canoa", "vehicle", 70, null],
      ["sailboat", "Veleiro", "vehicle", 10000, null],
      ["common-lodging", "Estadia comum (por noite)", "service", 0.5, null],
      [
        "comfortable-lodging",
        "Estadia confortável (por noite)",
        "service",
        4,
        null,
      ],
      ["luxury-lodging", "Estadia luxuosa (por noite)", "service", 20, null],
      ["land-transport", "Condução terrestre (por km)", "service", 0.5, null],
      ["sea-transport", "Condução marítima (por km)", "service", 0.1, null],
      ["air-transport", "Condução aérea (por km)", "service", 10, null],
      ["healer-service", "Curandeiro", "service", 5, null],
      ["spell-service-1", "Magia de 1º círculo", "service", 10, null],
      ["spell-service-2", "Magia de 2º círculo", "service", 90, null],
      ["spell-service-3", "Magia de 3º círculo", "service", 360, null],
      ["messenger-service", "Mensageiro (por km)", "service", 0.5, null],
    ] satisfies [
      id: string,
      name: string,
      category: string,
      price: number,
      spaces: number | null,
    ][]
  ).map(([id, name, category, price, spaces]) => ({
    id,
    name,
    source: SOURCE_BASE_BOOK,
    category,
    price,
    spaces,
    ...itemEffects[id],
  })),
  ...baseMagicAccessories,
  ...baseConsumableMagicItems,
  ...baseMagicArtifacts,
  ...threatsOfArtonItems,
  ...threatsOfArtonMagicItems,
  ...godsOfArtonItems,
  ...liturgicalItems,
  ...divineArtifacts,
  ...heroesOfArtonItems,
  ...heroesMagicEsotericsAccessories,
  ...heroesArtifacts,
]);

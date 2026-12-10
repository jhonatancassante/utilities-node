import {
  SOURCE_THREATS_OF_ARTON,
  armors,
  equipmentItems,
  itemImprovements,
  specialMaterials,
} from "@/features/character-sheet/lib/rules/data/index.js";
import { calculateMovement } from "@/features/character-sheet/lib/rules/calculations.js";
import {
  calculateEquipmentLoad,
  getCompatibleMaterials,
  validateItemImprovements,
} from "@/features/character-sheet/lib/rules/equipment.js";

// Fixtures transcritas das tabelas de Ameaças de Arton (Tabelas 3-2, 3-3 e
// 3-4, pp. 395–400). Só dados estruturados: nome, preço e espaços.

// [nome, categoria, preço, Defesa, penalidade, espaços]
const BOOK_ARMORS = [
  ["Armadura de ossos", "light", 120, 3, -2, 2],
  ["Veste de teia de aranha", "light", 3000, 4, 0, 2],
  ["Armadura de quitina", "heavy", 350, 7, -3, 5],
  ["Escudo de couro", "shield", 3, 1, -1, 1],
];

// [nome, categoria, preço, espaços (null = "—")]
const BOOK_ITEMS = [
  ["Algravia", "food", 3, null],
  ["Banquete de canceronte", "food", 36, null],
  ["Coc-au-triz", "food", 54, null],
  ["Cozido de serpe", "food", 12, null],
  ["Gorlogg ensopado", "food", 6, null],
  ["Omelete monstruosa", "food", 3, null],
  ["Sashimi de kraken", "food", 60, null],
  ["Bulette", "animal", 500, null],
  ["Capivara", "animal", 60, null],
  ["Corcel do deserto", "animal", 150, null],
  ["Dromedário", "animal", 75, null],
  ["Elefante", "animal", 1500, null],
  ["Hiena", "animal", 220, null],
  ["Leão", "animal", 800, null],
  ["Rinoceronte", "animal", 600, null],
  ["Urso pardo", "animal", 300, null],
  ["Caixa de voz", "adventure", 50, 1],
  ["Corda de teia", "adventure", 100, 1],
  ["Dente de wisphago", "adventure", 100, 1],
  ["Ankh solar", "esoteric", 450, 1],
  ["Tomo de guerra", "esoteric", 300, 1],
  ["Tomo do rancor", "esoteric", 750, 1],
  ["Bálsamo de drogadora", "alchemical-preparation", 60, 0.5],
  ["Bomba de fumaça", "alchemical-preparation", 15, 0.5],
  ["Elixir quimérico", "alchemical-preparation", 120, 0.5],
  ["Éter elemental", "alchemical-preparation", 60, 0.5],
  ["Isca putrefata", "alchemical-preparation", 60, 0.5],
  ["Lágrima pétrea", "alchemical-preparation", 30, 0.5],
  ["Óleo de baleia", "alchemical-preparation", 30, 0.5],
  ["Óleo de besouro", "alchemical-preparation", 50, 0.5],
  ["Pó azul", "alchemical-preparation", 150, 0.5],
  ["Corrosivo mineral", "alchemical-catalyst", 150, 0.5],
  ["Gelo extremo", "alchemical-catalyst", 150, 0.5],
  ["Pedaço de língua", "alchemical-catalyst", 30, 0.5],
  ["Raio cristalizado", "alchemical-catalyst", 150, 0.5],
  ["Esporos de cogumelo", "poison", 75, 0.5],
  ["Peçonha anciã", "poison", 1800, 0.5],
  ["Peçonha irritante", "poison", 10, 0.5],
  ["Veneno batráquio", "poison", 30, 0.5],
  ["Garra feroz", "clothing", 60, 1],
  ["Manto do mantor", "clothing", 450, 1],
  ["Manto pesado", "clothing", 10, 1],
  ["Sombreiro", "clothing", 10, 1],
  ["Traje selako", "clothing", 90, 1],
];

// Acréscimos da Tabela 3-4: [arma, armadura leve, armadura pesada, escudo,
// esotérico]
const BOOK_MATERIAL_PRICES = {
  "Casco de Monstro": [750, 750, 6000, 750, 6000],
  Lanajuste: [600, 1500, 3000, 1500, 3000],
  Prata: [600, 1500, 3000, 1500, 400],
};

const fromBook = (entries) =>
  entries.filter(
    ({ source, magic, category }) =>
      source === SOURCE_THREATS_OF_ARTON &&
      !magic &&
      !String(category).startsWith("magic-"),
  );

describe("Ameaças de Arton: armaduras e escudos (Tabela 3-2)", () => {
  const catalog = fromBook(armors);

  test.each(BOOK_ARMORS)(
    "%s",
    (name, category, price, defense, penalty, spaces) => {
      const armor = catalog.find((entry) => entry.name === name);

      expect(armor).toMatchObject({
        category,
        price,
        defenseBonus: defense,
        armorPenalty: penalty,
        spaces,
      });
    },
  );

  test("não há armaduras fora da tabela", () => {
    expect(catalog).toHaveLength(BOOK_ARMORS.length);
  });

  test("a Veste de teia concede +5 em Furtividade quando equipada", () => {
    const { itemSkillBonuses } = calculateEquipmentLoad({
      equipment: { armorId: "spider-silk-vest", items: [] },
    });

    expect(itemSkillBonuses.stealth).toBe(5);
  });

  test("a Armadura de ossos concede +1 em Intimidação", () => {
    const { itemSkillBonuses } = calculateEquipmentLoad({
      equipment: { armorId: "bone-armor", items: [] },
    });

    expect(itemSkillBonuses.intimidation).toBe(1);
  });

  test("a Veste de teia não aceita material especial", () => {
    expect(
      validateItemImprovements({
        itemCategory: "armor",
        itemId: "spider-silk-vest",
        armorCategory: "light",
        improvementIds: ["special-material"],
        materialId: "mithral",
      }).errors,
    ).toContain("Este item não pode receber a melhoria material especial.");
    expect(
      getCompatibleMaterials({
        itemCategory: "armor",
        itemId: "spider-silk-vest",
        armorCategory: "light",
      }),
    ).toEqual([]);
  });

  test("a Armadura de quitina é pesada mas não reduz o deslocamento", () => {
    const load = calculateEquipmentLoad({
      equipment: { armorId: "chitin-armor", items: [] },
    });

    expect(load.wearingHeavyArmor).toBe(true);
    expect(load.armorIgnoresMovementPenalty).toBe(true);
    expect(
      calculateMovement({
        raceId: "human",
        wearingHeavyArmor: load.wearingHeavyArmor,
        armorIgnoresMovementPenalty: load.armorIgnoresMovementPenalty,
      }).land,
    ).toBe(9);
    expect(
      calculateMovement({ raceId: "human", wearingHeavyArmor: true }).land,
    ).toBe(6);
  });
});

describe("Ameaças de Arton: itens gerais (Tabela 3-3)", () => {
  const catalog = fromBook(equipmentItems);

  test.each(BOOK_ITEMS)("%s", (name, category, price, spaces) => {
    const item = catalog.find((entry) => entry.name === name);

    expect(item).toMatchObject({ category, price, spaces });
    expect(item.effect).toEqual(expect.any(String));
  });

  test("não há itens fora da tabela e os ids são únicos", () => {
    expect(catalog).toHaveLength(BOOK_ITEMS.length);
    expect(new Set(equipmentItems.map(({ id }) => id)).size).toBe(
      equipmentItems.length,
    );
  });

  test("esotéricos são empunhados e vestuário é vestido", () => {
    expect(
      catalog
        .filter(({ category }) => category === "esoteric")
        .every(({ slot, hands }) => slot === "held" && hands === 1),
    ).toBe(true);
    expect(
      catalog
        .filter(({ category }) => category === "clothing")
        .every(({ slot }) => slot === "worn"),
    ).toBe(true);
  });
});

describe("Ameaças de Arton: materiais e melhorias", () => {
  const materials = fromBook(specialMaterials);

  test("traz os oito materiais do livro", () => {
    expect(materials.map(({ name }) => name).sort()).toEqual([
      "Casco de Monstro",
      "Couraça de Kaiju",
      "Couro de Bulette",
      "Cristal de Sol",
      "Lanajuste",
      "Pena de Kraken",
      "Prata",
      "Quitina Razza",
    ]);
  });

  test.each(Object.entries(BOOK_MATERIAL_PRICES))(
    "%s tem os preços da Tabela 3-4",
    (name, [weapon, lightArmor, heavyArmor, shield, esoteric]) => {
      const material = materials.find((entry) => entry.name === name);

      expect(material.additionalPrice).toEqual({
        weapon,
        lightArmor,
        heavyArmor,
        shield,
        esoteric,
      });
      expect(material.rare).toBeUndefined();
    },
  );

  test("os materiais fora da tabela são raros", () => {
    const priced = Object.keys(BOOK_MATERIAL_PRICES);

    expect(
      materials
        .filter(({ name }) => !priced.includes(name))
        .every(({ rare }) => rare === true),
    ).toBe(true);
  });

  test("Couro de Bulette só serve para armaduras e esotéricos", () => {
    expect(
      validateItemImprovements({
        itemCategory: "weapon",
        itemId: "longsword",
        improvementIds: ["special-material"],
        materialId: "bulette-hide",
      }).valid,
    ).toBe(false);
    expect(
      validateItemImprovements({
        itemCategory: "armor",
        itemId: "leather-armor",
        armorCategory: "light",
        improvementIds: ["special-material"],
        materialId: "bulette-hide",
      }).valid,
    ).toBe(true);
  });

  test("Multifuncional exige item que modifica perícia", () => {
    expect(itemImprovements.some(({ id }) => id === "multifunctional")).toBe(
      true,
    );
    expect(
      validateItemImprovements({
        itemCategory: "tool",
        itemModifiesSkill: true,
        improvementIds: ["multifunctional"],
      }).valid,
    ).toBe(true);
    expect(
      validateItemImprovements({
        itemCategory: "tool",
        improvementIds: ["multifunctional"],
      }).valid,
    ).toBe(false);
  });

  test("Penetrante é só para armas e exige Cruel", () => {
    expect(
      validateItemImprovements({
        itemCategory: "weapon",
        itemId: "longsword",
        improvementIds: ["penetrating"],
      }).errors,
    ).toContain("Penetrante exige a melhoria Cruel.");
    expect(
      validateItemImprovements({
        itemCategory: "weapon",
        itemId: "longsword",
        improvementIds: ["cruel", "penetrating"],
      }).valid,
    ).toBe(true);
    expect(
      validateItemImprovements({
        itemCategory: "armor",
        itemId: "leather-armor",
        armorCategory: "light",
        improvementIds: ["cruel", "penetrating"],
      }).valid,
    ).toBe(false);
  });
});

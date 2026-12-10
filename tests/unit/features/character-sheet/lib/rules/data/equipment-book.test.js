import {
  armors,
  equipmentItems,
  itemImprovements,
  specialMaterials,
  weapons,
  SOURCE_BASE_BOOK,
} from "@/features/character-sheet/lib/rules/data/index.js";

// Fixtures transcritas das tabelas do livro (Tabelas 3-3, 3-5, 3-6, 3-8 e 3-9).

// [nome, preço, dano, crítico, alcance, espaços]
const BOOK_WEAPONS = [
  ["Adaga", 2.0, "1d4", "19", "short", 1],
  ["Espada curta", 10.0, "1d6", "19", null, 1],
  ["Foice", 4.0, "1d6", "x3", null, 1],
  ["Clava", 0, "1d6", "x2", null, 1],
  ["Lança", 2.0, "1d6", "x2", "short", 1],
  ["Maça", 12.0, "1d8", "x2", null, 1],
  ["Bordão", 0, "1d6/1d6", "x2", null, 2],
  ["Pique", 2.0, "1d8", "x2", null, 2],
  ["Tacape", 0, "1d10", "x2", null, 2],
  ["Azagaia", 1.0, "1d6", "x2", "medium", 1],
  ["Besta leve", 35.0, "1d8", "19", "medium", 1],
  ["Funda", 0, "1d4", "x2", "medium", 1],
  ["Arco curto", 30.0, "1d6", "x3", "medium", 2],
  ["Machadinha", 6.0, "1d6", "x3", "short", 1],
  ["Cimitarra", 15.0, "1d6", "18", null, 1],
  ["Espada longa", 15.0, "1d8", "19", null, 1],
  ["Florete", 20, "1d6", "18", null, 1],
  ["Machado de batalha", 10.0, "1d8", "x3", null, 1],
  ["Mangual", 8.0, "1d8", "x2", null, 1],
  ["Martelo de guerra", 12.0, "1d8", "x3", null, 1],
  ["Picareta", 8.0, "1d6", "x4", null, 1],
  ["Tridente", 15.0, "1d8", "x2", "short", 1],
  ["Alabarda", 10.0, "1d10", "x3", null, 2],
  ["Alfange", 75.0, "2d4", "18", null, 2],
  ["Gadanho", 18.0, "2d4", "x4", null, 2],
  ["Lança montada", 10.0, "1d8", "x3", null, 2],
  ["Machado de guerra", 20, "1d12", "x3", null, 2],
  ["Marreta", 20, "3d4", "x2", null, 2],
  ["Montante", 50.0, "2d6", "19", null, 2],
  ["Arco longo", 100.0, "1d8", "x3", "medium", 2],
  ["Besta pesada", 50.0, "1d12", "19", "medium", 2],
  ["Chicote", 2.0, "1d3", "x2", null, 1],
  ["Espada bastarda", 35.0, "1d10/1d12", "19", null, 1],
  ["Katana", 100.0, "1d8/1d10", "19", null, 1],
  ["Machado anão", 30.0, "1d10", "x3", null, 1],
  ["Corrente de espinhos", 25.0, "2d4/2d4", "19", null, 2],
  ["Machado táurico", 50.0, "2d8", "x3", null, 2],
  ["Rede", 20, null, null, "short", 1],
  ["Pistola", 250.0, "2d6", "19/x3", "short", 1],
  ["Mosquete", 500.0, "2d8", "19/x3", "medium", 2],
];

// [nome, categoria, preço, bônus na Defesa, penalidade, espaços]
const BOOK_ARMORS = [
  ["Armadura acolchoada", "light", 5, 1, 0, 2],
  ["Armadura de couro", "light", 20, 2, 0, 2],
  ["Couro batido", "light", 35, 3, -1, 2],
  ["Gibão de peles", "light", 25, 4, -3, 2],
  ["Couraça", "light", 500, 5, -4, 2],
  ["Brunea", "heavy", 50, 5, -2, 5],
  ["Cota de malha", "heavy", 150, 6, -2, 5],
  ["Loriga segmentada", "heavy", 250, 7, -3, 5],
  ["Meia armadura", "heavy", 600, 8, -4, 5],
  ["Armadura completa", "heavy", 3000, 10, -5, 5],
  ["Escudo leve", "shield", 5, 1, -1, 1],
  ["Escudo pesado", "shield", 15, 2, -2, 2],
];

// [nome, preço, espaços]
const BOOK_ITEMS = [
  ["Água benta", 10.0, 0.5],
  ["Chapéu arcano", 50.0, 1.0],
  ["Algemas", 15.0, 1.0],
  ["Enfeite de elmo", 15.0, 1.0],
  ["Arpéu", 5.0, 1.0],
  ["Farrapos de ermitão", 1.0, 1.0],
  ["Bandoleira de poções", 20, 1.0],
  ["Gorro de ervas", 75.0, 1.0],
  ["Barraca", 10.0, 1.0],
  ["Luva de pelica", 5.0, 1.0],
  ["Corda", 1.0, 1.0],
  ["Manopla", 10.0, 1.0],
  ["Espelho", 10.0, 1.0],
  ["Manto camuflado", 12.0, 1.0],
  ["Lampião", 7.0, 1.0],
  ["Manto eclesiástico", 20, 1.0],
  ["Mochila", 2.0, 0],
  ["Robe místico", 50.0, 1.0],
  ["Mochila de aventureiro", 50.0, 0],
  ["Sapatos de camurça", 8.0, 1.0],
  ["Óleo", 0.1, 0.5],
  ["Tabardo", 10.0, 1.0],
  ["Organizador de pergaminhos", 25.0, 1.0],
  ["Traje da corte", 100.0, 1.0],
  ["Pé de cabra", 2.0, 1.0],
  ["Traje de viajante", 10.0, 0],
  ["Saco de dormir", 1.0, 1.0],
  ["Veste de seda", 25.0, 1.0],
  ["Símbolo sagrado", 5.0, 1.0],
  ["Tocha", 0.1, 1.0],
  ["Vara de madeira (3m)", 0.2, 1.0],
  ["Bolsa de pó", 300.0, 1.0],
  ["Cajado arcano", 1000.0, 2.0],
  ["Cetro elemental", 750.0, 1.0],
  ["Alaúde élfico", 300.0, 1.0],
  ["Costela de lich", 300.0, 1.0],
  ["Coleção de livros", 75.0, 1.0],
  ["Dedo de ente", 200.0, 1.0],
  ["Equipamento de viagem", 10.0, 1.0],
  ["Luva de ferro", 150.0, 1.0],
  ["Estojo de disfarces", 50.0, 1.0],
  ["Medalhão de prata", 750.0, 1.0],
  ["Flauta mística", 150.0, 1.0],
  ["Orbe cristalino", 750.0, 1.0],
  ["Gazua", 5.0, 1.0],
  ["Tomo hermético", 1500.0, 1.0],
  ["Varinha arcana", 100.0, 1.0],
  ["Instrumento musical", 35.0, 1.0],
  ["Luneta", 100.0, 1.0],
  ["Maleta de medicamentos", 50.0, 1.0],
  ["Ácido", 10.0, 0.5],
  ["Sela", 20, 1.0],
  ["Bálsamo restaurador", 10.0, 0.5],
  ["Tambor das profundezas", 80.0, 1.0],
  ["Bomba", 50.0, 0.5],
  ["Cosmético", 30.0, 0.5],
  ["Elixir do amor", 100.0, 0.5],
  ["Andrajos de aldeão", 1.0, 1.0],
  ["Essência de mana", 50.0, 0.5],
  ["Bandana", 5.0, 1.0],
  ["Fogo alquímico", 10.0, 0.5],
  ["Botas reforçadas", 20, 1.0],
  ["Pó do desaparecimento", 100.0, 0.5],
  ["Camisa bufante", 25.0, 1.0],
  ["Capa esvoaçante", 25.0, 1.0],
  ["Capa pesada", 15.0, 1.0],
  ["Baga-de-fogo", 30.0, 0.5],
  ["Casaco longo", 20, 1.0],
  ["Dente-de-dragão", 45.0, 0.5],
  ["Essência abissal", 150.0, 0.5],
  ["Alforje", 30.0, 0],
  ["Líquen lilás", 30.0, 0.5],
  ["Cão de caça", 150.0, 0],
  ["Musgo púrpura", 45.0, 0.5],
  ["Cavalo", 75.0, 0],
  ["Ossos de monstro", 45.0, 0.5],
  ["Cavalo de guerra", 400.0, 0],
  ["Pó de cristal", 30.0, 0.5],
  ["Estábulo (por dia)", 0.1, 0],
  ["Pó de giz", 30.0, 0.5],
  ["Pônei", 5.0, 0],
  ["Ramo verdejante", 45.0, 0.5],
  ["Pônei de guerra", 30.0, 0],
  ["Saco de sal", 45.0, 0.5],
  ["Trobo", 60.0, 0],
  ["Seixo de âmbar", 30.0, 0.5],
  ["Terra de cemitério", 30.0, 0.5],
  ["Balão goblin", 200.0, 0],
  ["Carroça", 150.0, 0],
  ["Beladona", 1500.0, 0.5],
  ["Carruagem", 500.0, 0],
  ["Bruma sonolenta", 150.0, 0.5],
  ["Canoa", 70.0, 0],
  ["Cicuta", 60.0, 0.5],
  ["Veleiro", 10000.0, 0],
  ["Essência de sombra", 100.0, 0.5],
  ["Névoa tóxica", 30.0, 0.5],
  ["Peçonha comum", 15.0, 0.5],
  ["Peçonha concentrada", 90.0, 0.5],
  ["Peçonha potente", 600.0, 0.5],
  ["Pó de lich", 3000.0, 0.5],
  ["Riso de Nimb", 150.0, 0.5],
  ["Batata valkariana", 2.0, 0.5],
  ["Gorad quente", 18.0, 0.5],
  ["Curandeiro", 5.0, 0],
  ["Macarrão de Yuvalin", 6.0, 0.5],
  ["Prato do aventureiro", 1.0, 0.5],
  ["Ração de viagem (por dia)", 0.5, 0.5],
  ["Refeição comum", 0.3, 0.5],
  ["Sopa de peixe", 1.0, 0.5],
];

// Tabela 3-9: arma, armadura leve, armadura pesada, escudo, esotérico.
const BOOK_MATERIAL_PRICES = {
  "Aço-rubi": [6000, 3000, 6000, 3000, 6000],
  Adamante: [3000, 6000, 18000, 6000, 3000],
  "Gelo eterno": [600, 1500, 3000, 1500, 3000],
  "Madeira Tollon": [1500, null, null, 1500, 1500],
  "Matéria Vermelha": [1500, 6000, 18000, 6000, 3000],
  Mitral: [1500, 1500, 12000, 1500, 3000],
};

describe("armas conforme a Tabela 3-3", () => {
  test("todas as armas do livro existem e nenhuma sobra", () => {
    expect(
      weapons
        .filter(
          ({ source, specific }) => source === SOURCE_BASE_BOOK && !specific,
        )
        .map((weapon) => weapon.name)
        .sort(),
    ).toEqual(BOOK_WEAPONS.map(([name]) => name).sort());
  });

  test.each(BOOK_WEAPONS)(
    "%s",
    (name, price, damage, critical, range, spaces) => {
      const weapon = weapons.find((entry) => entry.name === name);

      expect(weapon.price ?? 0).toBe(price);
      expect(weapon.damage ?? null).toBe(damage);
      expect(weapon.critical ?? null).toBe(critical);
      expect(weapon.range ?? null).toBe(range);
      expect(weapon.spaces).toBe(spaces);
    },
  );
});

describe("armaduras e escudos conforme a Tabela 3-5", () => {
  test.each(BOOK_ARMORS)(
    "%s",
    (name, category, price, defense, penalty, spaces) => {
      const armor = armors.find((entry) => entry.name === name);

      expect(armor.category).toBe(category);
      expect(armor.price).toBe(price);
      expect(armor.defenseBonus).toBe(defense);
      expect(armor.armorPenalty).toBe(penalty);
      expect(armor.spaces).toBe(spaces);
    },
  );

  test("não há armaduras fora da tabela", () => {
    expect(
      armors.filter(
        ({ source, specific }) => source === SOURCE_BASE_BOOK && !specific,
      ),
    ).toHaveLength(BOOK_ARMORS.length);
  });
});

describe("itens gerais conforme a Tabela 3-6", () => {
  test.each(BOOK_ITEMS)("%s", (name, price, spaces) => {
    const item = equipmentItems.find((entry) => entry.name === name);

    expect(item.price).toBe(price);
    expect(item.spaces ?? 0).toBe(spaces);
  });
});

describe("melhorias e materiais conforme as Tabelas 3-8 e 3-9", () => {
  test("Sob Medida vale para armaduras e escudos e exige Ajustada", () => {
    const improvement = itemImprovements.find(
      (entry) => entry.id === "custom-fit",
    );

    expect(improvement.categories).toEqual(["armor", "shield"]);
    expect(improvement.requires).toEqual(["adjusted"]);
  });

  test.each(Object.entries(BOOK_MATERIAL_PRICES))(
    "preços adicionais de %s",
    (name, [weapon, lightArmor, heavyArmor, shield, esoteric]) => {
      const material = specialMaterials.find((entry) => entry.name === name);

      expect(material.additionalPrice).toEqual({
        weapon,
        lightArmor,
        heavyArmor,
        shield,
        esoteric,
      });
    },
  );
});

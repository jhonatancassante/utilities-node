import {
  calculateIntelligentItemEgo,
  calculateIntelligentItemMana,
  findIntelligentItemPower,
  intelligentItemCapabilities,
  intelligentItemMajorPowers,
  intelligentItemMinorPowers,
} from "@/features/character-sheet/lib/rules/data/intelligent-items.js";
import {
  itemCurses,
  itemEnchantments,
} from "@/features/character-sheet/lib/rules/data/enchantments.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { validateItemImprovements } from "@/features/character-sheet/lib/rules/equipment.js";
import { ammunition } from "@/features/character-sheet/lib/rules/data/ammunition.js";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { calculateEquipmentEffects } from "@/features/character-sheet/lib/rules/equipment-use.js";

const heroesWeapons = weapons.filter(
  ({ source, magic }) => source === SOURCE_HEROES_OF_ARTON && !magic,
);
const heroesArmors = armors.filter(
  ({ source, magic }) => source === SOURCE_HEROES_OF_ARTON && !magic,
);

describe("Heróis de Arton: arsenal", () => {
  it("cadastra as armas e armaduras da Tabela 3-1 e 3-3", () => {
    expect(heroesWeapons).toHaveLength(39);
    expect(heroesArmors).toHaveLength(14);
  });

  it("usa munições existentes no catálogo", () => {
    const ids = new Set(ammunition.map(({ id }) => id));

    const missing = heroesWeapons
      .filter(({ ammunition: id }) => id && !ids.has(id))
      .map(({ id }) => id);

    expect(missing).toEqual([]);
  });

  it("registra dano, crítico e tipo de armas representativas", () => {
    const find = (id) => weapons.find((weapon) => weapon.id === id);

    expect(find("execution-sword")).toMatchObject({
      damage: "2d6",
      critical: "18/x4",
      damageType: "slashing",
    });
    expect(find("pole-axe").alternateUse).toMatchObject({
      proficiency: "martial",
      hands: 2,
    });
    expect(find("unhorser").damage).toBeUndefined();
  });

  it("aplica redução de dano e resistência a magia das armaduras", () => {
    const find = (id) => armors.find((armor) => armor.id === id);
    const stone = calculateEquipmentEffects({ armor: find("stone-armor") });
    const lead = calculateEquipmentEffects({ armor: find("lead-armor") });
    const coin = calculateEquipmentEffects({ armor: find("coin-mail") });

    expect(stone.combat.damageReduction).toBe(2);
    expect(lead.combat.magicResistance).toBe(2);
    expect(coin.skillBonuses.diplomacy).toBe(2);
  });

  it("o escudo de vime ocupa as duas mãos", () => {
    const shield = armors.find(({ id }) => id === "wicker-shield");

    expect(calculateEquipmentEffects({ shield }).handsUsed).toBe(2);
  });
});

describe("Heróis de Arton: itens gerais e melhorias", () => {
  const heroesItems = equipmentItems.filter(
    ({ source, grade, category }) =>
      source === SOURCE_HEROES_OF_ARTON && !grade && category !== "artifact",
  );

  it("cadastra os itens com preço, espaços e texto", () => {
    expect(heroesItems).toHaveLength(149);

    const incomplete = heroesItems
      .filter(({ effect }) => !effect)
      .map(({ id }) => id);

    expect(incomplete).toEqual([]);
  });

  it("aplica bônus fixos de itens vestidos", () => {
    const goggles = equipmentItems.find(({ id }) => id === "aeronaut-goggles");
    const effects = calculateEquipmentEffects({
      equipment: { items: [{ type: "item", id: goggles.id, inUse: true }] },
    });

    expect(effects.skillBonuses.piloting).toBe(1);
  });

  it("valida requisitos das melhorias novas", () => {
    const base = { itemCategory: "weapon", itemId: "long-sword" };

    expect(
      validateItemImprovements({ ...base, improvementIds: ["barbed"] }).errors,
    ).toHaveLength(1);
    expect(
      validateItemImprovements({ ...base, improvementIds: ["cruel", "barbed"] })
        .valid,
    ).toBe(true);
    expect(
      validateItemImprovements({
        itemCategory: "clothing",
        itemId: "plumed-hat",
        improvementIds: ["dazzling"],
      }).valid,
    ).toBe(false);
  });
});

describe("Heróis de Arton: magias novas", () => {
  const heroesSpells = spells.filter(
    ({ source }) => source === SOURCE_HEROES_OF_ARTON,
  );

  it("cadastra as 22 magias, com universais nas duas listas", () => {
    expect(new Set(heroesSpells.map(({ id }) => id)).size).toBe(22);

    const universal = heroesSpells.filter(({ id }) => id === "discricao");

    expect(universal.map(({ type }) => type).sort()).toEqual([
      "arcane",
      "divine",
    ]);
  });

  it("mantém círculo e escola das magias", () => {
    const find = (id) => heroesSpells.find((spell) => spell.id === id);

    expect(find("coracao-imortal")).toMatchObject({ circle: 3 });
    expect(find("transposicao")).toMatchObject({
      circle: 2,
      school: "conjuration",
    });
    expect(find("assobio-perigoso").enhancements).toEqual([]);
  });
});

describe("Heróis de Arton: itens mágicos", () => {
  const magicWeapons = weapons.filter(
    ({ source, magic }) => source === SOURCE_HEROES_OF_ARTON && magic,
  );
  const magicArmors = armors.filter(
    ({ source, magic }) => source === SOURCE_HEROES_OF_ARTON && magic,
  );
  const magic = [
    ...equipmentItems.filter(
      ({ source, grade }) => source === SOURCE_HEROES_OF_ARTON && grade,
    ),
    ...magicWeapons,
    ...magicArmors,
  ];
  const heroesEnchantments = itemEnchantments.filter(
    ({ source }) => source === SOURCE_HEROES_OF_ARTON,
  );

  it("cadastra armas, armaduras, escudos, esotéricos e acessórios específicos", () => {
    const count = (category) =>
      magic.filter((item) => item.category === category).length;

    expect(magicWeapons).toHaveLength(17);
    expect(
      magicArmors.filter(({ category }) => category !== "shield"),
    ).toHaveLength(5);
    expect(
      magicArmors.filter(({ category }) => category === "shield"),
    ).toHaveLength(5);
    expect(count("magic-esoteric")).toBe(4);
    expect(count("magic-accessory")).toBe(64);
  });

  it("usa as três classes de preço do livro", () => {
    const prices = {
      minor: magic.filter(({ grade }) => grade === "minor"),
      medium: magic.filter(({ grade }) => grade === "medium"),
      major: magic.filter(({ grade }) => grade === "major"),
    };

    expect(prices.minor.every(({ price }) => price <= 9000)).toBe(true);
    expect(prices.medium.every(({ price }) => price >= 10500)).toBe(true);
    expect(prices.major.every(({ price }) => price >= 22500)).toBe(true);
  });

  it("aplica o bônus fixo do Cinto da Leveza Graciosa", () => {
    const effects = calculateEquipmentEffects({
      equipment: {
        items: [{ type: "item", id: "cinto-da-leveza-graciosa", inUse: true }],
      },
    });

    expect(effects.skillBonuses.acrobatics).toBe(5);
  });

  it("cadastra os 76 encantos e valida os pré-requisitos", () => {
    expect(heroesEnchantments).toHaveLength(76);

    const names = new Set(heroesEnchantments.map(({ name }) => name));
    const lowercase = new Set(
      [...names].map((name) => name.toLocaleLowerCase("pt-BR")),
    );
    const unknown = heroesEnchantments
      .filter(({ prerequisite }) => prerequisite)
      .filter(
        ({ prerequisite }) =>
          prerequisite !== "outro encanto" &&
          !lowercase.has(prerequisite.toLocaleLowerCase("pt-BR")),
      )
      .map(({ prerequisite }) => prerequisite);

    // Formidável, abascanto, abençoado e tumular são encantos do Livro Base.
    expect(unknown.sort()).toEqual([
      "abascanto",
      "abençoado",
      "formidável",
      "formidável",
      "tumular",
    ]);
  });
  it("cadastra os 8 artefatos e aplica os bônus fixos", () => {
    const artifacts = equipmentItems.filter(
      ({ source, category }) =>
        source === SOURCE_HEROES_OF_ARTON && category === "artifact",
    );
    expect(artifacts).toHaveLength(8);

    const effects = calculateEquipmentEffects({
      equipment: {
        items: [{ type: "item", id: "monocle-of-truth", inUse: true }],
      },
    });
    expect(effects.skillBonuses.perception).toBe(10);
  });

  it("cadastra as 31 maldições, no máximo 3 por item", () => {
    expect(itemCurses).toHaveLength(31);
    expect(new Set(itemCurses.map(({ id }) => id)).size).toBe(31);
    expect(
      itemCurses.filter(({ appliesTo }) => appliesTo === "weapon"),
    ).toHaveLength(14);
  });

  it("calcula ego e PM de itens inteligentes", () => {
    // Exemplo do livro: maior, 3 menores, 1 maior, Int 3/Sab 4/Car 0, fala.
    expect(
      calculateIntelligentItemEgo({
        category: "major",
        attributes: { intelligence: 3, wisdom: 4, charisma: 0 },
        minorPowers: 3,
        majorPowers: 1,
        communication: "speech",
      }),
    ).toBe(28);
    expect(
      calculateIntelligentItemMana({
        category: "artifact",
        attributes: { intelligence: 5, wisdom: 2, charisma: 4 },
      }),
    ).toBe(31);
  });

  it("cobre toda a faixa d% das tabelas de itens inteligentes", () => {
    for (let roll = 1; roll <= 100; roll += 1) {
      expect(
        intelligentItemCapabilities.some(
          ({ min, max }) => roll >= min && roll <= max,
        ),
      ).toBe(true);
      expect(
        findIntelligentItemPower(intelligentItemMajorPowers, roll),
      ).not.toBeNull();
      expect(
        findIntelligentItemPower(intelligentItemMinorPowers, roll),
      ).not.toBeNull();
    }
  });
});

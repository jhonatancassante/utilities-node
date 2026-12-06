import { ammunition } from "@/features/character-sheet/lib/rules/data/ammunition.js";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import {
  itemImprovements,
  superiorItemDifficultyIncreases,
  superiorItemPriceIncreases,
} from "@/features/character-sheet/lib/rules/data/item-improvements.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { specialMaterials } from "@/features/character-sheet/lib/rules/data/special-materials.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { calculateEquipmentLoad } from "@/features/character-sheet/lib/rules/equipment.js";

describe("catálogo de equipamentos de Tormenta20", () => {
  test("disponibiliza armas simples, marciais, exóticas e de fogo", () => {
    expect(weapons.some((weapon) => weapon.proficiency === "simple")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "martial")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "exotic")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "firearms")).toBe(
      true,
    );
  });

  test("mantém dados mecânicos e preços das armas", () => {
    const greatsword = weapons.find((weapon) => weapon.id === "greatsword");

    expect(greatsword.damage).toBe("2d6");
    expect(greatsword.critical).toBe("19");
    expect(greatsword.price).toBe(50);
  });

  test("distingue armaduras leves, pesadas e escudos", () => {
    expect(armors.filter((armor) => armor.category === "light")).toHaveLength(
      5,
    );
    expect(armors.filter((armor) => armor.category === "heavy")).toHaveLength(
      5,
    );
    expect(armors.filter((armor) => armor.category === "shield")).toHaveLength(
      2,
    );
  });
});

describe("regras complementares de equipamentos de Tormenta20 v1.3", () => {
  test("mantém os catálogos completos e sem identificadores duplicados", () => {
    const catalogs = [
      weapons,
      armors,
      equipmentItems,
      ammunition,
      itemImprovements,
      specialMaterials,
    ];

    expect(weapons).toHaveLength(40);
    expect(armors).toHaveLength(12);
    expect(equipmentItems).toHaveLength(121);
    expect(ammunition).toHaveLength(4);
    expect(itemImprovements).toHaveLength(29);
    expect(specialMaterials).toHaveLength(6);

    for (const catalog of catalogs) {
      expect(new Set(catalog.map(({ id }) => id)).size).toBe(catalog.length);
    }
  });

  test("confere os preços e CDs adicionais de itens superiores", () => {
    expect(superiorItemPriceIncreases).toEqual({
      1: 300,
      2: 3000,
      3: 9000,
      4: 18000,
    });
    expect(superiorItemDifficultyIncreases).toEqual({
      1: 5,
      2: 10,
      3: 15,
      4: 20,
    });
  });

  test("inclui o alcance de Ataque Furtivo na melhoria Mira Telescópica", () => {
    const telescopicSight = itemImprovements.find(
      ({ id }) => id === "telescopic-sight",
    );

    expect(telescopicSight.effect).toMatchObject({
      rangeStep: 1,
      sneakAttackRange: "medium",
    });
    expect(telescopicSight.effectDescription).toContain(
      "alcance do Ataque Furtivo para médio",
    );
  });

  test("preserva as regras de compatibilidade da Madeira Tollon", () => {
    const tollonWood = specialMaterials.find(({ id }) => id === "tollon-wood");

    expect(tollonWood.compatibleWeaponIds).toEqual([
      "shortbow",
      "longbow",
      "quarterstaff",
      "club",
      "spear",
      "pike",
      "greatclub",
    ]);
    expect(tollonWood.compatibleShieldIds).toEqual(["light-shield"]);
    expect(tollonWood.additionalPrice.lightArmor).toBeNull();
    expect(tollonWood.additionalPrice.heavyArmor).toBeNull();
  });

  test("confere os valores de todas as armaduras e escudos", () => {
    expect(
      armors.map(({ id, price, defenseBonus, armorPenalty, spaces }) => [
        id,
        price,
        defenseBonus,
        armorPenalty,
        spaces,
      ]),
    ).toEqual([
      ["padded-armor", 5, 1, 0, 2],
      ["leather-armor", 20, 2, 0, 2],
      ["studded-leather", 35, 3, -1, 2],
      ["fur-armor", 25, 4, -3, 2],
      ["breastplate", 500, 5, -4, 2],
      ["scale-mail", 50, 5, -2, 5],
      ["chainmail", 150, 6, -2, 5],
      ["splint-mail", 250, 7, -3, 5],
      ["half-plate", 600, 8, -4, 5],
      ["full-plate", 3000, 10, -5, 5],
      ["light-shield", 5, 1, -1, 1],
      ["heavy-shield", 15, 2, -2, 2],
    ]);
  });

  test("confere os preços e espaços de todas as munições", () => {
    expect(
      ammunition.map(({ id, price, spaces }) => [id, price, spaces]),
    ).toEqual([
      ["bullets", 20, 1],
      ["arrows", 1, 1],
      ["stones", 0.5, 1],
      ["bolts", 2, 1],
    ]);
  });

  test("confere a tabela de preços dos seis materiais especiais", () => {
    expect(
      specialMaterials.map(({ id, additionalPrice }) => [id, additionalPrice]),
    ).toEqual([
      [
        "ruby-steel",
        {
          weapon: 6000,
          lightArmor: 3000,
          heavyArmor: 6000,
          shield: 3000,
          esoteric: 6000,
        },
      ],
      [
        "adamant",
        {
          weapon: 3000,
          lightArmor: 6000,
          heavyArmor: 18000,
          shield: 6000,
          esoteric: 3000,
        },
      ],
      [
        "eternal-ice",
        {
          weapon: 600,
          lightArmor: 1500,
          heavyArmor: 3000,
          shield: 1500,
          esoteric: 3000,
        },
      ],
      [
        "tollon-wood",
        {
          weapon: 1500,
          lightArmor: null,
          heavyArmor: null,
          shield: 1500,
          esoteric: 1500,
        },
      ],
      [
        "red-matter",
        {
          weapon: 1500,
          lightArmor: 6000,
          heavyArmor: 18000,
          shield: 6000,
          esoteric: 3000,
        },
      ],
      [
        "mithral",
        {
          weapon: 1500,
          lightArmor: 1500,
          heavyArmor: 12000,
          shield: 1500,
          esoteric: 3000,
        },
      ],
    ]);
  });

  test("confere os efeitos completos das melhorias especiais", () => {
    const improvementById = Object.fromEntries(
      itemImprovements.map((improvement) => [improvement.id, improvement]),
    );

    expect(improvementById.improved.effect).toMatchObject({
      skillBonus: 1,
      increasesExistingBonus: true,
    });
    expect(improvementById["gold-plated"].effect.mayAttractThieves).toBe(true);
    expect(improvementById["gem-studded"].effect.mayAttractThieves).toBe(true);
    expect(improvementById.discreet.effect).toMatchObject({
      spaces: -1,
      minimumSpaces: 1,
      thieveryBonusToHide: 5,
      canDisguiseAsInnocuousItem: true,
      canBeTelescopic: true,
    });
    expect(improvementById["esoteric-harmonized"].effect).toMatchObject({
      selectedSpellManaCost: -1,
      changeSpellRitualDays: 1,
      changeSpellRitualCost: 100,
    });
    expect(improvementById["alchemical-injection"].effect).toMatchObject({
      alchemicalDoses: 2,
      rechargeAction: "full",
    });
    expect(improvementById.polished.effect).toMatchObject({
      firstRoundDefense: 5,
      requiresIllumination: true,
    });
  });

  test("registra as regras especiais e os bônus de manobra das armas", () => {
    const weaponById = Object.fromEntries(
      weapons.map((weapon) => [weapon.id, weapon]),
    );

    expect(weaponById.dagger).toMatchObject({
      thrown: true,
      alternateAttackAttribute: "dexterity",
      concealmentBonus: 5,
    });
    expect(weaponById.javelin.meleeAttackPenalty).toBe(-5);
    expect(weaponById["light-crossbow"].reloadAction).toBe("movement");
    expect(weaponById["heavy-crossbow"].reloadAction).toBe("standard");
    expect(weaponById.pistol.reloadAction).toBe("standard");
    expect(weaponById.musket.reloadAction).toBe("standard");
    expect(weaponById.sling.reloadAction).toBe("movement");
    expect(weaponById.shortbow.reloadAction).toBe("free");
    expect(weaponById.longbow).toMatchObject({
      reloadAction: "free",
      mounted: false,
      usesStrengthForDamage: true,
    });
    expect(weaponById.lance.mountedChargeBonusDamage).toBe("2d8");
    expect(weaponById["dwarven-axe"].alternateUse).toEqual({
      proficiency: "martial",
      hands: 2,
      size: "two-handed",
    });
    expect(weaponById.flail.maneuverBonuses).toEqual({ disarm: 2 });
    expect(weaponById.trident.maneuverBonuses).toEqual({ trip: 2 });
    expect(weaponById.whip).toMatchObject({
      maneuverBonuses: { trip: 2, disarm: 2 },
      reachMeters: 4.5,
    });
    expect(weaponById["spiked-chain"]).toMatchObject({
      maneuverBonuses: { trip: 2, disarm: 2 },
      reachMeters: 4.5,
    });
    expect(weaponById.net.specialRules).toMatchObject({
      hitEffect: "entangled",
      movementMultiplier: 0.5,
      defensePenalty: -2,
      attackPenalty: -2,
      escapeDifficultyClass: 20,
      hitPoints: 5,
    });
  });
});

describe("cálculo integrado de equipamentos e carga", () => {
  test("soma Defesa, penalidades e espaços da armadura e do escudo", () => {
    const result = calculateEquipmentLoad({
      attributes: { strength: 2 },
      equipment: { armorId: "chainmail", shieldId: "heavy-shield", items: [] },
    });
    expect(result).toMatchObject({
      armorDefense: 6,
      shieldDefense: 2,
      armorPenalty: -4,
      wearingArmor: true,
      wearingHeavyArmor: true,
      carriedSpaces: 7,
      carryingCapacity: 14,
      maximumCapacity: 28,
      overloaded: false,
    });
    expect(result.errors).toEqual([]);
  });

  test("conta uma única vez a armadura equipada que também está na lista", () => {
    const result = calculateEquipmentLoad({
      attributes: { strength: 2 },
      equipment: {
        armorId: "chainmail",
        shieldId: "heavy-shield",
        items: [
          { type: "armor", id: "chainmail", quantity: 1 },
          { type: "armor", id: "heavy-shield", quantity: 1 },
        ],
      },
    });
    expect(result.carriedSpaces).toBe(7);
    expect(result.errors).toEqual([]);
  });

  test("aplica sobrecarga, penalidade adicional e limite máximo de carga", () => {
    const items = Array.from({ length: 8 }, () => ({
      type: "weapon",
      id: "greatsword",
      quantity: 1,
    }));
    const result = calculateEquipmentLoad({
      attributes: { strength: 0 },
      equipment: { items },
    });
    expect(result).toMatchObject({
      carriedSpaces: 16,
      armorPenalty: -5,
      overloaded: true,
      cannotCarry: false,
    });
    expect(result.errors).toEqual([]);
    const excessive = calculateEquipmentLoad({
      attributes: { strength: 0 },
      equipment: { items: [...items, ...items] },
    });
    expect(excessive.cannotCarry).toBe(true);
    expect(excessive.errors).toContain(
      "A carga de 32 espaços ultrapassa o máximo de 20 espaços que o personagem pode carregar.",
    );
  });

  test("calcula a capacidade com Força negativa", () => {
    expect(
      calculateEquipmentLoad({ attributes: { strength: -2 } }).carryingCapacity,
    ).toBe(8);
  });

  test("rejeita itens e quantidades inválidos", () => {
    const result = calculateEquipmentLoad({
      attributes: { strength: 0 },
      equipment: {
        items: [{ type: "weapon", id: "missing-item", quantity: 1 }],
      },
    });
    expect(result.errors).toContain(
      "O inventário contém um item ou quantidade inválida.",
    );
  });
});

describe("itens personalizados no inventário", () => {
  test("contabiliza itens personalizados quando seus espaços são informados", () => {
    const result = calculateEquipmentLoad({
      attributes: { strength: 0 },
      equipment: {
        items: [
          {
            type: "custom",
            id: "custom-1",
            name: "Ferramenta agrícola",
            spaces: 2,
            quantity: 3,
          },
        ],
      },
    });
    expect(result.carriedSpaces).toBe(6);
    expect(result.errors).toEqual([]);
  });

  test("mantém itens personalizados sem peso na lista sem inventar carga", () => {
    const result = calculateEquipmentLoad({
      attributes: { strength: 0 },
      equipment: {
        items: [
          {
            type: "custom",
            id: "custom-2",
            name: "Uniforme militar",
            spaces: null,
            quantity: 1,
          },
        ],
      },
    });
    expect(result.carriedSpaces).toBe(0);
    expect(result.errors).toEqual([]);
  });

  test("rejeita itens personalizados sem nome", () => {
    const result = calculateEquipmentLoad({
      attributes: { strength: 0 },
      equipment: {
        items: [
          {
            type: "custom",
            id: "custom-3",
            name: " ",
            spaces: null,
            quantity: 1,
          },
        ],
      },
    });
    expect(result.errors).toContain(
      "Itens personalizados precisam ter um nome.",
    );
  });
});

describe("itens iniciais sem espaços de carga definidos", () => {
  test("mantém mochila e traje de viajante sem inventar carga", () => {
    const result = calculateEquipmentLoad({
      attributes: { strength: 0 },
      equipment: {
        items: [
          { type: "item", id: "backpack", quantity: 1 },
          { type: "item", id: "traveler-clothes", quantity: 1 },
        ],
      },
    });

    expect(result.carriedSpaces).toBe(0);
    expect(result.errors).toEqual([]);
  });
});

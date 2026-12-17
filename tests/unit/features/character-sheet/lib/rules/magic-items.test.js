import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { baseEnchantments } from "@/features/character-sheet/lib/rules/data/base-enchantments.js";
import { itemEnchantments } from "@/features/character-sheet/lib/rules/data/enchantments.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { inventoryOptions } from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import { SOURCE_BASE_BOOK } from "@/features/character-sheet/lib/rules/data/sources.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import {
  collectEnchantmentEffects,
  countEnchantmentSlots,
  getEnchantableKind,
  getEnchantmentCost,
  validateEnchantments,
} from "@/features/character-sheet/lib/rules/enchantments.js";
import { calculateEquipmentLoad } from "@/features/character-sheet/lib/rules/equipment.js";
import { getHighestArcaneCircle } from "@/features/character-sheet/lib/rules/spellcasting.js";

const load = (equipment, extra = {}) =>
  calculateEquipmentLoad({
    attributes: { strength: 0, intelligence: 0 },
    equipment: { items: [], ...equipment },
    ...extra,
  });
const worn = (id) => ({ type: "item", id, quantity: 1, inUse: true });

describe("itens mágicos do Livro Base: catálogo", () => {
  const baseMagic = (list) =>
    list.filter(
      ({ source, magic }) => source === SOURCE_BASE_BOOK && magic === true,
    );

  test("encantos de armas (28) e de armaduras e escudos (25)", () => {
    expect(
      baseEnchantments.filter((e) => e.appliesTo === "weapon"),
    ).toHaveLength(28);
    expect(
      baseEnchantments.filter((e) => e.appliesTo !== "weapon"),
    ).toHaveLength(25);
  });

  test("65 acessórios, 4 artefatos, 38 poções e 5 pergaminhos", () => {
    const count = (category) =>
      equipmentItems.filter(
        (item) =>
          item.source === SOURCE_BASE_BOOK && item.category === category,
      ).length;

    expect(count("magic-accessory")).toBe(65);
    expect(count("magic-artifact")).toBe(4);
    expect(count("magic-potion")).toBe(38);
    expect(count("magic-scroll")).toBe(5);
  });

  test("18 armas específicas, a Espada-Deus e 13 armaduras e escudos", () => {
    expect(baseMagic(weapons)).toHaveLength(19);
    expect(baseMagic(armors)).toHaveLength(13);
  });

  test("armas e armaduras mágicas aparecem no seletor do inventário", () => {
    const ids = new Set(inventoryOptions.map(({ id }) => id));

    for (const id of [
      "lamina-da-luz",
      "cota-elfica",
      "espada-solar",
      "escudo-do-trovao",
      "anel-da-protecao",
      "adaga-da-bruma",
      "pocao-curar-ferimentos-1",
    ]) {
      expect(ids.has(id)).toBe(true);
    }
  });

  test("encantos de Heróis e do Livro Base têm ids únicos", () => {
    const ids = itemEnchantments.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("encantos: regras de validação", () => {
  test("Energética, Lancinante, Magnífica e Guardião contam como dois", () => {
    expect(countEnchantmentSlots(["formidavel", "magnifica"])).toBe(3);
    expect(countEnchantmentSlots(["defensor", "guardiao"])).toBe(3);
  });

  test("pré-requisito e limite de três encantos", () => {
    expect(
      validateEnchantments({ ids: ["magnifica"], kind: "weapon", label: "A" }),
    ).toHaveLength(1);
    expect(
      validateEnchantments({
        ids: ["formidavel", "magnifica"],
        kind: "weapon",
        label: "A",
      }),
    ).toEqual([]);
    expect(
      validateEnchantments({
        ids: ["formidavel", "magnifica", "flamejante"],
        kind: "weapon",
        label: "A",
      }).join(" "),
    ).toContain("só comporta 3");
  });

  test("Animado e Esmagador só em escudos; encantos de arma não vão em armadura", () => {
    expect(
      validateEnchantments({ ids: ["animado"], kind: "armor", label: "A" })
        .length,
    ).toBeGreaterThan(0);
    expect(
      validateEnchantments({ ids: ["animado"], kind: "shield", label: "E" }),
    ).toEqual([]);
    expect(
      validateEnchantments({ ids: ["flamejante"], kind: "armor", label: "A" })
        .length,
    ).toBeGreaterThan(0);
  });

  test("itens específicos não recebem encantos", () => {
    const sword = weapons.find(({ id }) => id === "lamina-da-luz");

    expect(getEnchantableKind("weapon", sword)).toBeNull();
    expect(
      getEnchantableKind(
        "weapon",
        weapons.find(({ id }) => id === "longsword"),
      ),
    ).toBe("weapon");
  });

  test("Tabela 8-7: preço e CD por número de encantos", () => {
    expect(getEnchantmentCost(["flamejante"])).toMatchObject({
      price: 18000,
      craftDifficulty: 10,
      tier: "menor",
    });
    expect(getEnchantmentCost(["flamejante", "gelido"])).toMatchObject({
      price: 36000,
      craftDifficulty: 15,
    });
    expect(getEnchantmentCost(["formidavel", "magnifica"])).toMatchObject({
      price: 72000,
      craftDifficulty: 20,
      tier: "maior",
    });
  });

  test("bônus de encantos não se acumulam: vale o maior", () => {
    const effects = collectEnchantmentEffects(
      ["formidavel", "magnifica"],
      "weapon",
    );

    expect(effects.attackBonus).toBe(4);
    expect(effects.damageBonus).toBe(4);
  });
});

describe("encantos: efeitos na ficha", () => {
  test("Defensor soma +2 e Guardião vale +4 (não se acumulam)", () => {
    expect(
      load({ armorId: "leather-armor", armorEnchantmentIds: ["defensor"] })
        .armorDefense,
    ).toBe(4);
    expect(
      load({
        armorId: "leather-armor",
        armorEnchantmentIds: ["defensor", "guardiao"],
      }).armorDefense,
    ).toBe(6);
  });

  test("Protetor dá +2 nas resistências e Abascanto dá resistência a magia", () => {
    const result = load({
      armorId: "leather-armor",
      armorEnchantmentIds: ["protetor", "abascanto"],
    });

    expect(result.armorSavingThrowBonuses).toEqual({
      fortitude: 2,
      reflexes: 2,
      will: 2,
    });
    expect(result.combatEffects.magicResistance).toBe(5);
  });

  test("Fortificado e Invulnerável diferem entre escudo e armadura", () => {
    const shield = load({
      shieldId: "heavy-shield",
      shieldEnchantmentIds: ["fortificado", "invulneravel"],
    });
    const armor = load({
      armorId: "full-plate",
      armorEnchantmentIds: ["fortificado", "invulneravel"],
    });

    expect(shield.combatEffects.ignoreExtraDamageChance).toBe(25);
    expect(shield.combatEffects.damageReduction).toBe(2);
    expect(armor.combatEffects.ignoreExtraDamageChance).toBe(50);
    expect(armor.combatEffects.damageReduction).toBe(5);
  });

  test("Acrobático e Sombrio dão +5 em perícias", () => {
    const result = load({
      armorId: "leather-armor",
      armorEnchantmentIds: ["acrobatico", "sombrio"],
    });

    expect(result.itemSkillBonuses).toMatchObject({
      acrobatics: 5,
      stealth: 5,
    });
  });

  test("Opaco dá RD 10 a ácido, eletricidade, fogo e frio", () => {
    const result = load({
      armorId: "leather-armor",
      armorEnchantmentIds: ["opaco"],
    });

    expect(result.combatEffects.damageReductionByType).toEqual({
      acid: 10,
      electricity: 10,
      fire: 10,
      cold: 10,
    });
  });

  test("Defensora em arma empunhada dá +2 na Defesa", () => {
    const equipped = load({
      items: [
        {
          type: "weapon",
          id: "longsword",
          quantity: 1,
          inUse: true,
          enchantmentIds: ["defensora"],
        },
      ],
    });
    const stored = load({
      items: [
        {
          type: "weapon",
          id: "longsword",
          quantity: 1,
          enchantmentIds: ["defensora"],
        },
      ],
    });

    expect(equipped.itemDefenseBonus).toBe(2);
    expect(stored.itemDefenseBonus).toBe(0);
  });

  test("encanto inválido no inventário gera erro", () => {
    const result = load({
      items: [
        {
          type: "weapon",
          id: "lamina-da-luz",
          quantity: 1,
          enchantmentIds: ["flamejante"],
        },
      ],
    });

    expect(result.errors.join(" ")).toContain("não pode receber encantos");
  });
});

describe("acessórios e itens específicos", () => {
  test("Anel da Proteção e Colar Guardião: Defesa de itens não se acumula", () => {
    expect(load({ items: [worn("anel-da-protecao")] }).itemDefenseBonus).toBe(
      2,
    );
    expect(
      load({ items: [worn("anel-da-protecao"), worn("colar-guardiao")] })
        .itemDefenseBonus,
    ).toBe(5);
  });

  test("Braceletes ocupam o lugar da armadura, mas somam com outros itens", () => {
    const result = load({
      armorId: "leather-armor",
      items: [worn("braceletes-de-ouro"), worn("anel-da-protecao")],
    });

    expect(result.armorDefense).toBe(8);
    expect(result.itemDefenseBonus).toBe(2);
    expect(
      load({
        armorId: "full-plate",
        items: [worn("braceletes-de-bronze"), worn("braceletes-de-ouro")],
      }).armorDefense,
    ).toBe(10);
  });

  test("bônus de itens mágicos na mesma perícia não se acumulam", () => {
    const result = load({
      items: [worn("manto-elfico"), worn("manto-do-morcego")],
    });

    expect(result.itemSkillBonuses.stealth).toBe(5);
  });

  test("Manto da Resistência dá +2 em todas as resistências", () => {
    expect(
      load({ items: [worn("manto-da-resistencia")] }).armorSavingThrowBonuses,
    ).toEqual({ fortitude: 2, reflexes: 2, will: 2 });
  });

  test("Anel da Vitalidade (+10 PV), Anel da Energia (+5 PM) e atributos", () => {
    const result = load({
      items: [
        worn("anel-da-vitalidade"),
        worn("anel-da-energia"),
        worn("cinto-da-forca-do-gigante"),
        worn("manoplas-da-forca-do-ogro"),
      ],
    });

    expect(result.itemHitPoints).toBe(10);
    expect(result.equipmentManaBonus).toBe(5);
    expect(result.itemAttributeBonuses.strength).toBe(2);
  });

  test("Robe do Arquimago: Defesa 5 + círculo e metade em resistências", () => {
    const circle = getHighestArcaneCircle({ arcanist: 9 });
    const result = load(
      { items: [worn("robe-do-arquimago")] },
      { arcaneCircle: circle },
    );

    expect(circle).toBe(3);
    expect(result.itemDefenseBonus).toBe(8);
    expect(result.armorSavingThrowBonuses.fortitude).toBe(4);
    expect(
      load({ items: [worn("robe-do-arquimago")] }, { arcaneCircle: 0 })
        .itemDefenseBonus,
    ).toBe(0);
  });

  test("Mochila de Carga aumenta a capacidade em 10 espaços", () => {
    const base = load({}).carryingCapacity;
    const result = load({
      items: [{ type: "item", id: "mochila-de-carga", quantity: 1 }],
    });

    expect(result.carryingCapacity).toBe(base + 10);
  });

  test("armaduras específicas: Cota Élfica, Baluarte Anão e Manto da Noite", () => {
    const elven = load({ armorId: "cota-elfica" });

    expect(elven.armorDefense).toBe(8);
    expect(elven.maxDexterityInHeavyArmor).toBe(Infinity);
    expect(load({ armorId: "baluarte-anao" })).toMatchObject({
      armorDefense: 13,
    });
    expect(
      load({ armorId: "baluarte-anao" }).combatEffects.damageReduction,
    ).toBe(5);
    expect(load({ armorId: "manto-da-noite" }).itemSkillBonuses.stealth).toBe(
      5,
    );
  });

  test("armas específicas: bônus de ataque, resistências e RD", () => {
    expect(weapons.find(({ id }) => id === "cajado-do-poder")).toMatchObject({
      attackBonus: 4,
      damageBonus: 4,
      defenseBonus: 2,
    });
    const sortuda = load({
      items: [
        { type: "weapon", id: "espada-sortuda", quantity: 1, inUse: true },
      ],
    });
    const avalanche = load({
      items: [{ type: "weapon", id: "avalanche", quantity: 1, inUse: true }],
    });

    expect(sortuda.armorSavingThrowBonuses.will).toBe(2);
    expect(avalanche.combatEffects.damageReductionByType.fire).toBe(10);
    expect(
      load({
        items: [
          { type: "weapon", id: "cajado-do-poder", quantity: 1, inUse: true },
        ],
      }).itemDefenseBonus,
    ).toBe(2);
  });

  test("Heróis e Ameaças: peças mágicas entram como armas e armaduras", () => {
    expect(armors.find(({ id }) => id === "escudo-do-trovao")).toMatchObject({
      defenseBonus: 6,
      armorPenalty: 0,
      magic: true,
    });
    expect(weapons.find(({ id }) => id === "pistola-demoniaca")).toMatchObject({
      attackBonus: 2,
      magic: true,
    });
    expect(
      load({ items: [worn("amuleto-do-abutre")] }).equipmentManaBonus,
    ).toBe(50);
  });
});

describe("encantos que ignoram a penalidade de armadura", () => {
  test("Acrobático devolve a penalidade da peça só em Acrobacia", () => {
    const plain = load({ armorId: "full-plate" });
    const enchanted = load({
      armorId: "full-plate",
      armorEnchantmentIds: ["acrobatico"],
    });

    expect(plain.armorPenalty).toBe(-5);
    expect(enchanted.armorPenalty).toBe(-5);
    expect(enchanted.skillPenalties.acrobatics).toBe(5);
    expect(enchanted.skillPenalties.stealth).toBeUndefined();
    expect(enchanted.itemSkillBonuses).toEqual({ acrobatics: 5 });
  });

  test("Sombrio no escudo ignora só a penalidade do escudo", () => {
    const result = load({
      armorId: "full-plate",
      shieldId: "heavy-shield",
      shieldEnchantmentIds: ["sombrio"],
    });
    const shield = armors.find(({ id }) => id === "heavy-shield");

    expect(result.skillPenalties.stealth).toBe(-shield.armorPenalty);
  });
});

import { armors } from "@/features/character-sheet/lib/rules/data/armors.ts";
import {
  calculateEquipmentLoad,
  calculateSuperiorItemCrafting,
  calculateSuperiorItemPrice,
  getCompatibleMaterials,
  getMaterialOptions,
  getSuperiorItemPriceIncrease,
  validateItemImprovements,
} from "@/features/character-sheet/lib/rules/equipment.ts";
import {
  collectProficiencies,
  type Proficiencies,
} from "@/features/character-sheet/lib/rules/proficiency.ts";
import type {
  DraftEquipment,
  EquipmentEntry,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";

const load = (
  equipment: Partial<DraftEquipment>,
  extra: Parameters<typeof calculateEquipmentLoad>[0] = {},
) =>
  calculateEquipmentLoad({
    attributes: { strength: 0, intelligence: 0 },
    equipment: { items: [], ...equipment },
    ...extra,
  });
const worn = (id: string): EquipmentEntry => ({
  type: "item",
  id,
  quantity: 1,
  inUse: true,
});

describe("features/character-sheet/lib/rules/equipment.ts", () => {
  describe(".getSuperiorItemPriceIncrease()", () => {
    test("Com o número de melhorias", () => {
      expect([0, 1, 4].map(getSuperiorItemPriceIncrease)).toEqual([
        0, 300, 18000,
      ]);
    });

    test("Com número de melhorias inválido", () => {
      for (const count of [-1, 5, 1.5]) {
        expect(() => getSuperiorItemPriceIncrease(count)).toThrow(
          "O número de melhorias deve ser um inteiro entre zero e quatro.",
        );
      }
    });
  });

  describe(".validateItemImprovements()", () => {
    test("Com melhoria exigida ausente e melhorias incompatíveis", () => {
      const errors = (improvementIds: string[]) =>
        validateItemImprovements({ itemCategory: "weapon", improvementIds })
          .errors;
      expect(errors(["pungent"])).toEqual([
        "Pungente exige a melhoria Certeira.",
      ]);
      expect(errors(["massive", "precise"]).join(" ")).toContain(
        "não pode ser combinada",
      );
    });

    test("Com uma entre várias melhorias exigidas", () => {
      const withImprovements = (...improvementIds: string[]) =>
        validateItemImprovements({
          itemCategory: "clothing",
          itemId: "plumed-hat",
          improvementIds,
        }).errors;

      expect(withImprovements("dazzling")).toEqual([
        "Deslumbrante exige Banhado a Ouro ou Cravejado de Gemas.",
      ]);
      expect(withImprovements("gold-plated", "dazzling")).toEqual([]);
      expect(withImprovements("gem-studded", "dazzling")).toEqual([]);
    });

    test("Com outra melhoria exigida ou categoria de item errada", () => {
      const errors = (itemCategory: string, improvementId: string) =>
        validateItemImprovements({
          itemCategory,
          improvementIds: [improvementId],
        }).errors;
      expect(errors("weapon", "conduit")).toEqual([]);
      expect(errors("weapon", "devoted").join(" ")).toContain(
        "exige a melhoria",
      );
      expect(errors("clothing", "conduit").join(" ")).toContain(
        "não pode ser aplicada a esta categoria de item",
      );
    });

    test("Com melhoria repetida, inexistente ou acima do limite", () => {
      const errors = (improvementIds: string[]) =>
        validateItemImprovements({ itemCategory: "weapon", improvementIds })
          .errors;
      expect(errors(["cruel", "cruel"])).toEqual([
        "Uma mesma melhoria não pode ser aplicada mais de uma vez.",
      ]);
      expect(errors(["nada"])).toEqual(["Melhoria não encontrada: nada."]);
      expect(errors(["a", "b", "c", "d", "e"])).toContain(
        "Um item superior pode possuir no máximo quatro melhorias.",
      );
    });

    test("Com melhoria que exige armadura pesada", () => {
      expect(
        validateItemImprovements({
          itemCategory: "armor",
          armorCategory: "light",
          improvementIds: ["delicate"],
        }).valid,
      ).toBe(false);

      expect(
        validateItemImprovements({
          itemCategory: "armor",
          armorCategory: "heavy",
          improvementIds: ["delicate"],
        }).valid,
      ).toBe(true);
    });

    test("Com Mira Telescópica em arma de disparo, de arremesso e funda", () => {
      const isValid = (itemId: string) =>
        validateItemImprovements({
          itemCategory: "weapon",
          itemId,
          improvementIds: ["telescopic-sight"],
        }).valid;
      expect(["longbow", "javelin", "sling"].map(isValid)).toEqual([
        true,
        false,
        false,
      ]);
    });

    test("Com material sem a melhoria Material Especial e vice-versa", () => {
      const errors = (improvementIds: string[], materialId?: string) =>
        validateItemImprovements({
          itemCategory: "weapon",
          itemId: "longsword",
          improvementIds,
          materialId,
        }).errors;
      expect(errors([], "adamant")).toEqual([
        "A escolha de material especial exige a melhoria Material Especial.",
      ]);
      expect(errors(["special-material"])).toEqual([
        "Escolha o material especial do item.",
      ]);
      expect(errors(["special-material"], "adamant")).toEqual([]);
    });

    test("Com material restrito a certas armas e escudos", () => {
      const isValid = (itemCategory: string, itemId: string) =>
        validateItemImprovements({
          itemCategory,
          itemId,
          improvementIds: ["special-material"],
          materialId: "tollon-wood",
        }).valid;
      expect(isValid("weapon", "longbow")).toBe(true);
      expect(isValid("weapon", "longsword")).toBe(false);
      expect(isValid("shield", "light-shield")).toBe(true);
      expect(isValid("shield", "heavy-shield")).toBe(false);
      expect(isValid("armor", "leather-armor")).toBe(false);
    });
  });

  describe(".calculateSuperiorItemPrice()", () => {
    test("Com preço-base inválido", () => {
      for (const basePrice of [Number.NaN, -1]) {
        expect(() =>
          // @ts-expect-error a categoria não importa aqui
          calculateSuperiorItemPrice({ basePrice, improvementCount: 1 }),
        ).toThrow("O preço-base do item deve ser um número não negativo.");
      }
    });

    test("Com material inexistente ou de outra categoria", () => {
      const price = (materialId: string, itemCategory: string) => () =>
        calculateSuperiorItemPrice({
          basePrice: 10,
          improvementCount: 1,
          itemCategory,
          materialId,
        });
      expect(price("nada", "weapon")).toThrow(
        "Material especial não encontrado: nada.",
      );
      expect(price("mithral", "clothing")).toThrow(
        "O material especial não pode ser aplicado a esta categoria de item.",
      );
    });
  });

  describe(".calculateSuperiorItemCrafting()", () => {
    test("Com preço, custo de fabricação e CD", () => {
      expect(
        // @ts-expect-error sem material, a categoria não importa
        calculateSuperiorItemCrafting({
          basePrice: 500,
          improvementCount: 2,
          baseDifficultyClass: 15,
        }),
      ).toEqual({ price: 3500, craftingCost: 1166, difficultyClass: 25 });
    });

    test("Com CD-base ausente ou inválida", () => {
      for (const baseDifficultyClass of [undefined, 25]) {
        expect(() =>
          calculateSuperiorItemCrafting({
            basePrice: 500,
            improvementCount: 2,
            // @ts-expect-error CD ausente de propósito
            baseDifficultyClass,
          }),
        ).toThrow("A CD-base de fabricação deve ser 15 ou 20.");
      }
    });

    test("Com material especial", () => {
      expect(
        calculateSuperiorItemCrafting({
          basePrice: 15,
          improvementCount: 1,
          itemCategory: "weapon",
          materialId: "mithral",
          baseDifficultyClass: 20,
        }),
      ).toEqual({ price: 1815, craftingCost: 605, difficultyClass: 25 });
    });
  });

  describe(".getMaterialOptions()", () => {
    test("O preço e o efeito são os da peça que recebe o material", () => {
      const describeOn = (itemCategory: string, armorCategory?: string) =>
        getMaterialOptions({ itemCategory, armorCategory }).find(
          ({ id }) => id === "ruby-steel",
        )!.description;

      expect(describeOn("weapon")).toMatch(/^T\$ 6\.000 a mais\. Ignora 10/);
      expect(describeOn("armor", "light")).toMatch(/^T\$ 3\.000 a mais/);
      expect(describeOn("armor", "heavy")).toMatch(/^T\$ 6\.000 a mais/);
      expect(describeOn("shield")).toMatch(/^T\$ 3\.000 a mais\. Armaduras/);
    });
  });

  describe(".getCompatibleMaterials()", () => {
    test("Com arma compatível e incompatível", () => {
      const ids = (itemId: string) =>
        getCompatibleMaterials({ itemCategory: "weapon", itemId }).map(
          ({ id }) => id,
        );
      expect(ids("longbow")).toContain("tollon-wood");
      expect(ids("longsword")).toContain("mithral");
      expect(ids("longsword")).not.toContain("tollon-wood");
    });
  });

  describe(".calculateEquipmentLoad()", () => {
    test("Com capacidade extra e com Destreza no lugar da Força", () => {
      const capacity = (
        options: Parameters<typeof calculateEquipmentLoad>[0],
      ) =>
        calculateEquipmentLoad({
          attributes: { strength: 1, dexterity: 3 },
          ...options,
        }).carryingCapacity;

      expect(capacity({ extraCapacity: 2 })).toBe(capacity({}) + 2);
      expect(capacity({ loadAttribute: "dexterity" })).toBe(capacity({}) + 4);
    });

    const equipped: Partial<DraftEquipment> = {
      armorId: "scale-mail",
      shieldId: "light-shield",
      items: [
        { type: "weapon", id: "longsword", quantity: 1 },
        { type: "weapon", id: "dagger", quantity: 1 },
      ],
    };
    const loadWith = (proficiencies: Proficiencies | null) =>
      load(equipped, { proficiencies });

    test("Sem proficiência com a armadura, o escudo e a arma", () => {
      const result = loadWith(collectProficiencies({ base: [] }));
      expect(result.unproficientWeaponIds).toEqual(["longsword"]);
      expect(result.nonProficientArmorPenalty).toBeLessThan(0);
      expect(result.nonProficientArmorPenalty).toBe(result.armorPenalty);
      expect(result.useWarnings.join(" ")).toMatch(
        /Sem proficiência com Espada longa: -5/,
      );
      expect(result.useWarnings.join(" ")).toMatch(
        /Sem proficiência com Brunea/,
      );
    });

    test("Com proficiência em tudo o que está equipado", () => {
      const result = loadWith(
        collectProficiencies({
          base: ["martial-weapons", "heavy-armor", "shields"],
        }),
      );
      expect(result.unproficientWeaponIds).toEqual([]);
      expect(result.nonProficientArmorPenalty).toBe(0);
    });

    test("Sem proficiências informadas, nada é cobrado", () => {
      const result = loadWith(null);
      expect(result.unproficientWeaponIds).toEqual([]);
      expect(result.nonProficientArmorPenalty).toBe(0);
    });

    test("Com armadura e escudo somados", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 2 },
        equipment: {
          armorId: "chainmail",
          shieldId: "heavy-shield",
          items: [],
        },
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

    test("Com armadura e escudo inexistentes", () => {
      expect(load({ armorId: "nada", shieldId: "nada" }).issues).toEqual([
        {
          field: "armor",
          message: "A armadura selecionada não existe no catálogo.",
        },
        {
          field: "shield",
          message: "O escudo selecionado não existe no catálogo.",
        },
      ]);
    });

    test("Com a armadura equipada também na lista", () => {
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

    test("Com sobrecarga e acima do limite máximo", () => {
      const items = Array.from({ length: 8 }, (): EquipmentEntry => ({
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

    test("Com Força negativa", () => {
      expect(
        calculateEquipmentLoad({ attributes: { strength: -2 } })
          .carryingCapacity,
      ).toBe(8);
    });

    test("Com item ou quantidade inválidos", () => {
      const errors = (id: string, quantity: number) =>
        load({ items: [{ type: "weapon", id, quantity }] }).errors;
      const message = "O inventário contém um item ou quantidade inválida.";
      expect(errors("missing-item", 1)).toEqual([message]);
      expect(errors("dagger", 0)).toEqual([message]);
    });

    test("Com item personalizado que ocupa espaços", () => {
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

    test("Com item personalizado sem espaços", () => {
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

    test("Com item personalizado sem nome", () => {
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

    test("Com itens do catálogo sem custo em espaços", () => {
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

    test("Com armadura que dá bônus de resistência", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: { armorId: "padded-armor", items: [] },
      });

      expect(result.armorSavingThrowBonuses).toEqual({
        fortitude: 2,
        reflexes: 0,
        will: 0,
      });
    });

    test("Sem armadura, sem bônus de resistência", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: { items: [] },
      });

      expect(result.armorSavingThrowBonuses).toEqual({
        fortitude: 0,
        reflexes: 0,
        will: 0,
      });
    });

    test("Com 1 espaço a cada mil moedas", () => {
      expect([999, 2500].map((coins) => load({ coins }).carriedSpaces)).toEqual(
        [0, 2],
      );
    });

    test("Com poderes que aumentam a capacidade", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0, intelligence: 3 },
        generalPowerIds: ["costas-largas", "inventario-organizado"],
      });
      expect(result.carryingCapacity).toBe(10 + 5 + 3);
    });

    test("Com itens de meio espaço e Inventário Organizado", () => {
      const items: EquipmentEntry[] = [
        { type: "item", id: "acid", quantity: 4 },
      ];
      expect(load({ items }).carriedSpaces).toBe(2);
      expect(
        load({ items }, { generalPowerIds: ["inventario-organizado"] })
          .carriedSpaces,
      ).toBe(1);
    });

    test("Com armas de mitral e mínimo de 1 espaço", () => {
      const spaces = (id: string) =>
        load({
          items: [{ type: "weapon", id, quantity: 1, materialId: "mithral" }],
        }).carriedSpaces;
      expect(spaces("greatsword")).toBe(1);
      expect(spaces("longsword")).toBe(1);
    });

    test("Com item que aumenta a capacidade", () => {
      const base = load({}).carryingCapacity;
      const result = load({
        items: [{ type: "item", id: "mochila-de-carga", quantity: 1 }],
      });

      expect(result.carryingCapacity).toBe(base + 10);
    });

    test("Com Força somada pelos itens do devoto", () => {
      const base = { attributes: { strength: 0 }, deityId: "kallyadranoch" };
      const withBones = calculateEquipmentLoad({
        ...base,
        equipment: { items: [worn("draconic-bones")] },
      });
      const without = calculateEquipmentLoad({
        ...base,
        equipment: { items: [] },
      });
      expect(withBones.carryingCapacity - without.carryingCapacity).toBe(4);
      expect(withBones.itemAttributeBonuses.strength).toBe(2);
    });

    test("Com adamante em armadura leve e pesada", () => {
      expect(
        load({ armorId: "leather-armor", armorMaterialId: "adamant" })
          .combatEffects.damageReduction,
      ).toBe(2);
      expect(
        load({ armorId: "full-plate", armorMaterialId: "adamant" })
          .combatEffects.damageReduction,
      ).toBe(5);
    });

    test("Com efeitos de material somados na armadura e no escudo", () => {
      const result = load({
        armorId: "leather-armor",
        armorMaterialId: "ruby-steel",
        shieldId: "light-shield",
        shieldMaterialId: "ruby-steel",
      });

      expect(result.combatEffects.ignoreExtraDamageChance).toBe(50);
    });

    test("Com material que reduz dano de um tipo", () => {
      expect(
        load({ armorId: "full-plate", armorMaterialId: "eternal-ice" })
          .combatEffects.damageReductionByType,
      ).toEqual({ fire: 10 });
    });

    test("Com Matéria Vermelha e penalidade em perícias de Carisma", () => {
      const result = load({
        armorId: "full-plate",
        armorMaterialId: "red-matter",
      });

      expect(result.combatEffects.attackFailureChance).toBe(25);
      expect(result.skillPenalties.diplomacy).toBe(-2);
      expect(result.skillPenalties.intimidation).toBeUndefined();
    });

    test("Com mitral em armadura leve e pesada", () => {
      const light = load({
        armorId: "studded-leather",
        armorMaterialId: "mithral",
      });
      const heavy = load({
        armorId: "full-plate",
        armorMaterialId: "mithral",
      });

      expect(light.armorPenalty).toBe(0);
      expect(heavy.armorPenalty).toBe(-3);
      expect(heavy.maxDexterityInHeavyArmor).toBe(2);
      expect(light.maxDexterityInHeavyArmor).toBeNull();
      expect(heavy.carriedSpaces).toBe(4);
    });

    test("Com material incompatível com a armadura", () => {
      const result = load({
        armorId: "leather-armor",
        armorMaterialId: "tollon-wood",
      });

      expect(result.errors.join(" ")).toContain("Madeira Tollon");
    });

    test("Com encantos de Defesa que não se acumulam", () => {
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

    test("Com encantos de resistência", () => {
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

    test("Com encantos diferentes entre escudo e armadura", () => {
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

    test("Com encanto que reduz dano por tipo", () => {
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

    test("Com arma defensora empunhada e guardada", () => {
      const defense = (inUse: boolean) =>
        load({
          items: [
            {
              type: "weapon",
              id: "longsword",
              quantity: 1,
              inUse,
              enchantmentIds: ["defensora"],
            },
          ],
        }).itemDefenseBonus;
      expect(defense(true)).toBe(2);
      expect(defense(false)).toBe(0);
    });

    test("Com encanto num item específico", () => {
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

    test("Com encanto que ignora a penalidade da armadura numa perícia", () => {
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

    test("Com encanto que ignora só a penalidade do escudo", () => {
      const result = load({
        armorId: "full-plate",
        shieldId: "heavy-shield",
        shieldEnchantmentIds: ["sombrio"],
      });
      const shield = armors.find(({ id }) => id === "heavy-shield");

      expect(result.skillPenalties.stealth).toBe(-shield!.armorPenalty);
    });

    test("Com itens de Defesa que não se acumulam", () => {
      expect(load({ items: [worn("anel-da-protecao")] }).itemDefenseBonus).toBe(
        2,
      );
      expect(
        load({ items: [worn("anel-da-protecao"), worn("colar-guardiao")] })
          .itemDefenseBonus,
      ).toBe(5);
    });

    test("Com braceletes no lugar do bônus da armadura", () => {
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

    test("Com itens mágicos na mesma perícia", () => {
      const result = load({
        items: [worn("manto-elfico"), worn("manto-do-morcego")],
      });

      expect(result.itemSkillBonuses.stealth).toBe(5);
    });

    test("Com itens que dão PV, PM e atributo", () => {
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

    test("Com Robe do Arquimago conforme o círculo arcano", () => {
      const robe = (arcaneCircle: number) =>
        load({ items: [worn("robe-do-arquimago")] }, { arcaneCircle });
      expect(robe(3).itemDefenseBonus).toBe(8);
      expect(robe(3).armorSavingThrowBonuses.fortitude).toBe(4);
      expect(robe(0).itemDefenseBonus).toBe(0);
    });

    test("Com armadura mágica que libera a Destreza ou reduz dano", () => {
      expect(load({ armorId: "cota-elfica" }).maxDexterityInHeavyArmor).toBe(
        Infinity,
      );
      expect(
        load({ armorId: "baluarte-anao" }).combatEffects.damageReduction,
      ).toBe(5);
    });

    test("Com arma mágica que dá Defesa, resistência e redução de dano", () => {
      const wield = (id: string) =>
        load({ items: [{ type: "weapon", id, quantity: 1, inUse: true }] });
      expect(wield("cajado-do-poder").itemDefenseBonus).toBe(2);
      expect(wield("espada-sortuda").armorSavingThrowBonuses.will).toBe(2);
      expect(wield("avalanche").combatEffects.damageReductionByType.fire).toBe(
        10,
      );
    });
  });
});

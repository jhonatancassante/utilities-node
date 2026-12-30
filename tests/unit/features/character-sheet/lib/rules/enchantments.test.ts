import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  collectEnchantmentEffects,
  countEnchantmentSlots,
  getEnchantableKind,
  getEnchantmentCost,
  getEnchantmentOptions,
  validateEnchantments,
  type EnchantableKind,
} from "@/features/character-sheet/lib/rules/enchantments.ts";

describe("features/character-sheet/lib/rules/enchantments.ts", () => {
  describe(".countEnchantmentSlots()", () => {
    test("Com encantos que contam como dois", () => {
      expect(countEnchantmentSlots(["formidavel", "magnifica"])).toBe(3);
      expect(countEnchantmentSlots(["defensor", "guardiao"])).toBe(3);
    });
  });

  describe(".getEnchantableKind()", () => {
    test("Com arma comum, arma mágica e item sem encantos", () => {
      const weaponById = (id: string) =>
        weapons.find((weapon) => weapon.id === id);
      expect(getEnchantableKind("weapon", weaponById("longsword"))).toBe(
        "weapon",
      );
      expect(
        getEnchantableKind("weapon", weaponById("lamina-da-luz")),
      ).toBeNull();
      // @ts-expect-error a munição não tem nenhum dos campos lidos
      expect(getEnchantableKind("ammunition", { id: "arrows" })).toBeNull();
    });

    test("Com escudo, esotérico e vestuário", () => {
      expect(getEnchantableKind("armor", { category: "shield" })).toBe(
        "shield",
      );
      expect(getEnchantableKind("armor", { category: "heavy" })).toBe("armor");
      expect(getEnchantableKind("item", { category: "esoteric" })).toBe(
        "esoteric",
      );
      expect(getEnchantableKind("item", { category: "clothing" })).toBe(
        "accessory",
      );
    });
  });

  describe(".getEnchantmentOptions()", () => {
    test("Com encantos filtrados pelo tipo de item", () => {
      const ids = (kind: EnchantableKind) =>
        getEnchantmentOptions(kind).map(({ id }) => id);
      expect(ids("shield")).toEqual(
        expect.arrayContaining(["animado", "defensor"]),
      );
      expect(ids("armor")).not.toContain("animado");
      expect(ids("armor")).not.toContain("flamejante");
    });
  });

  describe(".validateEnchantments()", () => {
    test("Com pré-requisito e com limite de três encantos", () => {
      expect(
        validateEnchantments({
          ids: ["magnifica"],
          kind: "weapon",
          label: "A",
        }),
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

    test("Com encanto de outro tipo de item", () => {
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

    test("Com encanto repetido, inexistente ou em item que não aceita", () => {
      const errors = (ids: string[], kind: EnchantableKind | null = "weapon") =>
        validateEnchantments({ ids, kind, label: "Espada" });
      expect(errors(["flamejante", "flamejante"])).toEqual([
        "Espada repete um encanto.",
      ]);
      expect(errors(["nada"])).toEqual([
        "Espada tem um encanto inexistente: nada.",
      ]);
      expect(errors(["flamejante"], null)).toEqual([
        "Espada não pode receber encantos.",
      ]);
      expect(errors([], null)).toEqual([]);
    });
  });

  describe(".getEnchantmentCost()", () => {
    test("Com preço e CD por número de encantos", () => {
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
  });

  describe(".collectEnchantmentEffects()", () => {
    test("Com o maior bônus de cada estatística", () => {
      const effects = collectEnchantmentEffects(
        ["formidavel", "magnifica"],
        "weapon",
      );

      expect(effects.attackBonus).toBe(4);
      expect(effects.damageBonus).toBe(4);
    });
  });
});

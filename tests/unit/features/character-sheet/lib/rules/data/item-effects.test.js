import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { itemEffects } from "@/features/character-sheet/lib/rules/data/item-effects.js";
import { materialEffects } from "@/features/character-sheet/lib/rules/data/material-effects.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { specialMaterials } from "@/features/character-sheet/lib/rules/data/special-materials.js";

describe("features/character-sheet/lib/rules/data/item-effects.js", () => {
  const itemIds = new Set(equipmentItems.map(({ id }) => id));

  describe("itemEffects", () => {
    test("Todo efeito pertence a um item do catálogo", () => {
      expect(Object.keys(itemEffects).filter((id) => !itemIds.has(id))).toEqual(
        [],
      );
    });

    test("Todo item com efeito traz texto e dados válidos", () => {
      const entries = Object.entries(itemEffects);
      const invalid = entries
        .filter(([, effect]) => {
          const skillIds = Object.keys(effect.skillBonuses || {});

          return (
            typeof effect.effect !== "string" ||
            ![undefined, "worn", "held"].includes(effect.slot) ||
            (effect.slot === "held" && ![1, 2].includes(effect.hands)) ||
            skillIds.some((skillId) => !(skillId in skills))
          );
        })
        .map(([id]) => id);

      expect(entries.length).toBeGreaterThan(0);
      expect(invalid).toEqual([]);
    });
  });

  describe("equipmentItems", () => {
    test("Todos os esotéricos e vestuários têm efeito modelado", () => {
      const missing = equipmentItems
        .filter(
          ({ category, id }) =>
            ["esoteric", "clothing"].includes(category) &&
            id !== "traveler-clothes",
        )
        .filter((item) => !itemEffects[item.id] && !item.effect);

      expect(missing).toEqual([]);
    });
  });

  describe("materialEffects", () => {
    test("Cada material especial tem efeitos numéricos modelados", () => {
      expect(Object.keys(materialEffects).sort()).toEqual(
        specialMaterials.map(({ id }) => id).sort(),
      );
    });
  });
});

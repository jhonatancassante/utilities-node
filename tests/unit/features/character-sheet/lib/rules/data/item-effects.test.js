import { itemEffects } from "@/features/character-sheet/lib/rules/data/item-effects.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";

describe("features/character-sheet/lib/rules/data/item-effects.js", () => {
  describe("itemEffects", () => {
    test("Todo efeito pertence a um item do catálogo", () => {
      const itemIds = new Set(equipmentItems.map(({ id }) => id));
      expect(Object.keys(itemEffects).filter((id) => !itemIds.has(id))).toEqual(
        [],
      );
    });

    test("Uso e perícias de cada efeito são válidos", () => {
      const entries = Object.entries(itemEffects);
      const invalid = entries
        .filter(([, effect]) => {
          const skillIds = Object.keys(effect.skillBonuses || {});

          return (
            ![undefined, "worn", "held"].includes(effect.slot) ||
            (effect.slot === "held" && ![1, 2].includes(effect.hands)) ||
            skillIds.some((skillId) => !(skillId in skills))
          );
        })
        .map(([id]) => id);

      expect(invalid).toEqual([]);
    });
  });
});

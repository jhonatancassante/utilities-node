import { itemEnchantments } from "@/features/character-sheet/lib/rules/data/enchantments.ts";

describe("features/character-sheet/lib/rules/data/enchantments.ts", () => {
  describe("itemEnchantments", () => {
    test("Ids são únicos entre os livros", () => {
      const ids = itemEnchantments.map(({ id }) => id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    test("Pré-requisitos apontam para encantos existentes", () => {
      const normalize = (text: string) => text.toLocaleLowerCase("pt-BR");
      const known = new Set(
        itemEnchantments.flatMap(({ id, name }) => [id, normalize(name)]),
      );
      const broken = itemEnchantments.filter(
        ({ prerequisite }) =>
          prerequisite &&
          prerequisite !== "outro encanto" &&
          !known.has(normalize(prerequisite)),
      );
      expect(broken.map(({ id }) => id)).toEqual([]);
    });
  });
});

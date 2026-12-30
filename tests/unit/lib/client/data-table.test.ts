import { compareValues, getVisiblePages } from "@/lib/client/data-table.ts";

describe("lib/client/data-table.ts", () => {
  describe(".compareValues()", () => {
    test.each([
      ["números pelo valor", [10, 9, 100], [9, 10, 100]],
      [
        "textos sem diferenciar acento",
        ["Zeca", "Érica", "ana"],
        ["ana", "Érica", "Zeca"],
      ],
      ["números dentro do texto", ["item 10", "item 9"], ["item 9", "item 10"]],
      ["vazios primeiro", ["b", null, "a"], [null, "a", "b"]],
    ])("Ordem crescente com %s", (_title, values: unknown[], expected) => {
      expect([...values].sort(compareValues)).toEqual(expected);
    });
  });

  describe(".getVisiblePages()", () => {
    test.each([
      [1, 1, [1]],
      [1, 3, [1, 2, 3]],
      [1, 9, [1, 2, 3, 4]],
      [5, 9, [3, 4, 5, 6]],
      [9, 9, [6, 7, 8, 9]],
    ])("Página %i de %i", (currentPage, pageCount, expected) => {
      expect(getVisiblePages(currentPage, pageCount)).toEqual(expected);
    });
  });
});

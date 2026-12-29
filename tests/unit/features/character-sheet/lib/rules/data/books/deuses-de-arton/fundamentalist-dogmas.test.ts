import {
  getFundamentalistDogma,
  getFundamentalistDogmaKinds,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/fundamentalist-dogmas.ts";

describe("features/character-sheet/lib/rules/data/books/deuses-de-arton/fundamentalist-dogmas.ts", () => {
  describe(".getFundamentalistDogmaKinds()", () => {
    test("Com divindade sem dogma de druida e com divindade inexistente", () => {
      expect(getFundamentalistDogmaKinds("azgher")).toEqual([
        "priest",
        "paladin",
      ]);
      expect(getFundamentalistDogmaKinds("inexistente")).toEqual([]);
    });
  });

  describe(".getFundamentalistDogma()", () => {
    test("Paladino herda o dogma do sacerdote quando o livro manda", () => {
      const dogma = (deityId: string, kind: string) =>
        getFundamentalistDogma({ deityId, kind });
      const priest = dogma("azgher", "priest");

      expect(priest).not.toBe("");
      expect(dogma("azgher", "paladin").startsWith(`${priest} `)).toBe(true);
      expect(dogma("lena", "paladin")).not.toContain(dogma("lena", "priest"));
    });

    test("Com devoção ampla e com dogma inexistente", () => {
      expect(getFundamentalistDogma({ broad: "pantheon" })).not.toBe("");
      expect(getFundamentalistDogma({ broad: "inexistente" })).toBe("");
      expect(getFundamentalistDogma({ deityId: "azgher", kind: "druid" })).toBe(
        "",
      );
    });
  });
});

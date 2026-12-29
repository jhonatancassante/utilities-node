import { getAddablePartners } from "@/features/character-sheet/lib/partner-options.ts";

describe("features/character-sheet/lib/partner-options.ts", () => {
  describe(".getAddablePartners()", () => {
    const list = (options: Partial<Parameters<typeof getAddablePartners>[0]>) =>
      getAddablePartners({
        isMount: false,
        enabledSources: ["livro-base", "ameacas-de-arton"],
        entries: [],
        ...options,
      }).map(({ id }) => id);

    test("Com parceiros e com montarias, não mistura os dois tipos", () => {
      expect(list({ isMount: false })).toContain("adepto");
      expect(list({ isMount: false })).not.toContain("cavalo");
      expect(list({ isMount: true })).toContain("cavalo");
      expect(list({ isMount: true })).not.toContain("adepto");
    });

    test("Com livro desativado, parceiro repetido, exclusivo de origem e requisito não cumprido", () => {
      expect(list({ isMount: true })).toContain("mamute");
      expect(
        list({ isMount: true, enabledSources: ["livro-base"] }),
      ).not.toContain("mamute");
      expect(list({ entries: [{ id: "adepto" }] })).not.toContain("adepto");
      expect(list({})).not.toContain("animal-de-estimacao");
      expect(list({})).not.toContain("verilemur");
      expect(list({ deityId: "khalmyr" })).toContain("verilemur");
    });
  });
});

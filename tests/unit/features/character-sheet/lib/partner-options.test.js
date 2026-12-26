import {
  getAddablePartners,
  isPartnerRequirementMet,
} from "@/features/character-sheet/lib/partner-options.js";

describe("features/character-sheet/lib/partner-options.js", () => {
  describe(".isPartnerRequirementMet()", () => {
    test("Sem requisito, com divindade, classe e status divino", () => {
      const isMet = (requirement, context = {}) =>
        isPartnerRequirementMet(
          { requirement },
          { deityId: null, classLevels: {}, divineStatus: 0, ...context },
        );

      expect(isMet(null)).toBe(true);
      expect(isMet({ deity: "khalmyr" })).toBe(false);
      expect(isMet({ deity: "khalmyr" }, { deityId: "nimb" })).toBe(false);
      expect(isMet({ deity: "khalmyr" }, { deityId: "khalmyr" })).toBe(true);
      expect(isMet({ classId: "druid" })).toBe(false);
      expect(isMet({ classId: "druid" }, { classLevels: { druid: 1 } })).toBe(
        true,
      );
      expect(isMet({ divineStatus: true })).toBe(false);
      expect(isMet({ divineStatus: true }, { divineStatus: 1 })).toBe(true);
    });
  });

  describe(".getAddablePartners()", () => {
    const list = (options) =>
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

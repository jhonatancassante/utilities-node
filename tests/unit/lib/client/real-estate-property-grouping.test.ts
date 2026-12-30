import getGroupingIssues, {
  changeGrouping,
  getPositionsToReview,
} from "@/lib/client/real-estate-property-grouping.ts";

function createProperty(
  physicalRegistration: string,
  grouping: string,
  physicalPropertyId: number,
) {
  return {
    physical_property_id: physicalPropertyId,
    physical_registration: physicalRegistration,
    ctm: "123456",
    grouping,
  };
}

describe("lib/client/real-estate-property-grouping.ts", () => {
  describe(".getGroupingIssues()", () => {
    test("Aceitando um conjunto totalmente individual", () => {
      const records = [
        createProperty("123456.01", "I", 1),
        createProperty("123456.02", "I", 2),
      ];

      expect(getGroupingIssues(records)).toEqual([]);
    });

    test("Aceitando um conjunto com um principal e agregados", () => {
      const records = [
        createProperty("123456.01", "P", 1),
        createProperty("123456.02", "A", 2),
        createProperty("123456.03", "A", 3),
      ];

      expect(getGroupingIssues(records)).toEqual([]);
    });

    test("Identificando ausência de cadastro principal", () => {
      const records = [
        createProperty("123456.01", "A", 1),
        createProperty("123456.02", "A", 2),
      ];

      expect(getGroupingIssues(records)[0]!.issues).toEqual(
        expect.arrayContaining([
          "O conjunto deve possuir exatamente um cadastro principal (P).",
          "O cadastro terminado em .01 não pode estar classificado como agregado (A).",
        ]),
      );
    });

    test("Identificando principal fora do cadastro terminado em .01", () => {
      const records = [
        createProperty("123456.01", "A", 1),
        createProperty("123456.02", "P", 2),
      ];

      expect(getGroupingIssues(records)[0]!.issues).toEqual(
        expect.arrayContaining([
          "O cadastro terminado em .01 não pode estar classificado como agregado (A).",
          "Somente o cadastro terminado em .01 pode ser principal (P).",
        ]),
      );
    });

    test("Identificando mais de um cadastro principal", () => {
      const records = [
        createProperty("123456.01", "P", 1),
        createProperty("123456.02", "P", 2),
      ];

      expect(getGroupingIssues(records)[0]!.issues).toEqual(
        expect.arrayContaining([
          "O conjunto deve possuir exatamente um cadastro principal (P).",
          "Somente o cadastro terminado em .01 pode ser principal (P).",
        ]),
      );
    });

    test("Identificando mistura de cadastros individuais e englobados", () => {
      const records = [
        createProperty("123456.01", "P", 1),
        createProperty("123456.02", "A", 2),
        createProperty("123456.03", "I", 3),
      ];

      expect(getGroupingIssues(records)[0]!.issues).toContain(
        "O CTM mistura cadastros individuais (I) com cadastros englobados (P/A).",
      );
    });

    test("Identificando classificação desconhecida", () => {
      expect(
        getGroupingIssues([createProperty("123456.01", "X", 1)])[0]!.issues,
      ).toEqual(["Há cadastro com classificação diferente de I, P ou A."]);
    });
  });

  test("Corrigindo só a linha escolhida quando o ID físico se repete", () => {
    const records = [
      { ...createProperty("999999.01", "I", 1), ctm: "999999" },
      createProperty("123456.01", "P", 2),
      createProperty("123456.02", "I", 2),
    ];

    expect(getPositionsToReview(records)).toEqual([1, 2]);
    expect(changeGrouping(records, [2], "A")).toEqual([
      records[0],
      records[1],
      { ...records[2], grouping: "A" },
    ]);
  });
});

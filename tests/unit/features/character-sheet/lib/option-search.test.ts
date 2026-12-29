import {
  chooseOnEnter,
  findFirstSelectable,
} from "@/features/character-sheet/lib/option-search.ts";

describe("features/character-sheet/lib/option-search.ts", () => {
  describe(".findFirstSelectable()", () => {
    const options = [
      { id: "a", name: "A", missingRequirements: ["Treinado em Luta"] },
      { id: "b", name: "B", disabled: true },
      { id: "c", name: "C" },
      { id: "d", name: "D" },
    ];

    test("Pula opções bloqueadas e devolve a primeira escolhível", () => {
      expect(findFirstSelectable(options, { selected: "" })?.id).toBe("c");
    });

    test("Devolve a primeira opção quando nada bloqueia", () => {
      expect(findFirstSelectable(options.slice(2), { selected: "" })?.id).toBe(
        "c",
      );
    });

    test("Mantém escolhível a opção já selecionada", () => {
      expect(findFirstSelectable(options, { selected: "a" })?.id).toBe("a");
    });

    test("Com a lista bloqueada, só a opção selecionada é escolhível", () => {
      expect(
        findFirstSelectable(options, { selected: "", disabled: true }),
      ).toBeUndefined();
      expect(
        findFirstSelectable(options, { selected: "d", disabled: true })?.id,
      ).toBe("d");
    });

    test("Lista vazia devolve undefined", () => {
      expect(findFirstSelectable([], { selected: "" })).toBeUndefined();
    });
  });

  describe(".chooseOnEnter()", () => {
    const options = [
      { id: "couraca", name: "Couraça de ferro" },
      { id: "ferro", name: "Ferro" },
    ];
    const choose = (
      customName: string,
      overrides?: Partial<Parameters<typeof chooseOnEnter>[1]>,
    ) =>
      chooseOnEnter(options, {
        customName,
        canCreate: false,
        isSameName: (name) => name === customName,
        selected: "",
        ...overrides,
      });

    test("Busca vazia não escolhe nada", () => {
      expect(choose("")).toBeUndefined();
    });

    test("Valor próprio vence a primeira opção parecida", () => {
      expect(choose("Fer", { canCreate: true })).toBe("Fer");
      expect(
        choose("Fer", { canCreate: true, disabled: true }),
      ).toBeUndefined();
    });

    test("Nome igual vence a primeira da lista", () => {
      expect(choose("Ferro")).toBe("ferro");
    });

    test("Sem valor próprio, escolhe a primeira opção", () => {
      expect(choose("Fer")).toBe("couraca");
    });
  });
});

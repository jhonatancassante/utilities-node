import { findFirstSelectable } from "@/features/character-sheet/lib/option-search.js";

describe("features/character-sheet/lib/option-search.js", () => {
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
});

import { getCreationLevel } from "@/features/character-sheet/lib/creation-level.js";

describe("features/character-sheet/lib/creation-level.js", () => {
  describe(".getCreationLevel()", () => {
    test("Sem nível inicial nem idade, é o 1º nível", () => {
      expect(getCreationLevel()).toBe(1);
    });

    test("Usa o nível inicial escolhido durante a criação", () => {
      expect(
        getCreationLevel({
          startLevel: 5,
          ageBracket: "young",
          progressionLevel: 1,
        }),
      ).toBe(5);
    });

    test("Soma os níveis extras da faixa etária", () => {
      expect(getCreationLevel({ startLevel: 1, ageBracket: "mature" })).toBe(2);
      expect(getCreationLevel({ startLevel: 3, ageBracket: "old" })).toBe(5);
    });

    test("Nunca passa do 20º nível", () => {
      expect(getCreationLevel({ startLevel: 20, ageBracket: "old" })).toBe(20);
    });

    test("Ao editar uma ficha pronta, vale o nível registrado na evolução", () => {
      expect(
        getCreationLevel({
          startLevel: 1,
          ageBracket: "young",
          progressionLevel: 7,
          editing: true,
        }),
      ).toBe(7);
    });
  });
});

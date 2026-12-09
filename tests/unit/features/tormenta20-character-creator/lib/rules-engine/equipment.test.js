import { armors } from "@/features/tormenta20-character-creator/lib/rules-engine/data/armors.js";
import { weapons } from "@/features/tormenta20-character-creator/lib/rules-engine/data/weapons.js";

describe("catálogo de equipamentos de Tormenta20", () => {
  test("disponibiliza armas simples, marciais, exóticas e de fogo", () => {
    expect(weapons.some((weapon) => weapon.proficiency === "simple")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "martial")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "exotic")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "firearms")).toBe(
      true,
    );
  });

  test("mantém dados mecânicos e preços das armas", () => {
    const greatsword = weapons.find((weapon) => weapon.id === "greatsword");

    expect(greatsword.damage).toBe("2d6");
    expect(greatsword.critical).toBe("19");
    expect(greatsword.price).toBe(50);
  });

  test("distingue armaduras leves, pesadas e escudos", () => {
    expect(armors.filter((armor) => armor.category === "light")).toHaveLength(
      5,
    );
    expect(armors.filter((armor) => armor.category === "heavy")).toHaveLength(
      5,
    );
    expect(armors.filter((armor) => armor.category === "shield")).toHaveLength(
      2,
    );
  });
});

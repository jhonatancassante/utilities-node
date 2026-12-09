import {
  SOURCE_THREATS_OF_ARTON,
  spells,
} from "@/features/character-sheet/lib/rules/data/index.js";
import { getSpellId } from "@/features/character-sheet/lib/rules/data/spells/index.js";

// Fixture transcrita de "Novas Magias" (pp. 404–405):
// [nome, tipo, círculo, escola, execução, alcance, qtde. de aprimoramentos]
const BOOK_SPELLS = [
  ["Açoite Flamejante", "arcane", 1, "conjuration", "padrão", "pessoal", 3],
  ["Dardo Gélido", "arcane", 1, "evocation", "padrão", "curto", 2],
  [
    "Invocar Fagulha Elemental",
    "arcane",
    2,
    "conjuration",
    "completa",
    "curto",
    2,
  ],
  ["Jato Corrosivo", "arcane", 1, "evocation", "padrão", "pessoal", 2],
  ["Katana Celestial", "divine", 5, "evocation", "padrão", "pessoal", 2],
  ["Momento de Tormenta", "arcane", 2, "conjuration", "completa", "pessoal", 3],
  ["Momento de Tormenta", "divine", 2, "conjuration", "completa", "pessoal", 3],
  [
    "Transformação em Dragão",
    "arcane",
    4,
    "transmutation",
    "completa",
    "pessoal",
    5,
  ],
];

const bookSpells = spells.filter(
  ({ source }) => source === SOURCE_THREATS_OF_ARTON,
);

describe("Ameaças de Arton: novas magias", () => {
  test("o catálogo do livro tem exatamente as magias da fixture", () => {
    expect(
      bookSpells.map(({ name, type, circle }) => `${name}|${type}|${circle}`),
    ).toEqual(
      BOOK_SPELLS.map(([name, type, circle]) => `${name}|${type}|${circle}`),
    );
  });

  test.each(BOOK_SPELLS)(
    "%s (%s, %dº círculo)",
    (name, type, circle, school, execution, range, enhancements) => {
      const spell = bookSpells.find(
        (entry) => entry.name === name && entry.type === type,
      );

      expect(spell).toMatchObject({
        id: getSpellId(name),
        circle,
        school,
        execution,
        range,
      });
      expect(spell.enhancements).toHaveLength(enhancements);
      expect(spell.description).toEqual(expect.any(String));
      expect(spell.summary).toEqual(expect.any(String));
    },
  );

  test("nenhum id do livro colide com uma magia do Livro Base", () => {
    const baseIds = new Set(
      spells
        .filter(({ source }) => source !== SOURCE_THREATS_OF_ARTON)
        .map(({ id }) => id),
    );

    expect(bookSpells.filter(({ id }) => baseIds.has(id))).toEqual([]);
  });

  test("Dardo Gélido causa 2d6 de frio, deixa lento e tem resistência parcial", () => {
    const spell = bookSpells.find(({ id }) => id === "dardo-gelido");

    expect(spell.description).toContain("2d6 pontos de dano de frio");
    expect(spell.resistance).toBe("Fortitude parcial");
  });
});

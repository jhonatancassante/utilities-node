import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";

// Tabela 2-1 do livro (Tormenta20 Jogo do Ano v1.3, p. 115):
// atributo-chave, "somente treinada" e penalidade de armadura.
const BOOK_TABLE = {
  acrobatics: ["dexterity", false, true],
  animalHandling: ["charisma", true, false],
  athletics: ["strength", false, false],
  performance: ["charisma", true, false],
  ride: ["dexterity", false, false],
  knowledge: ["intelligence", true, false],
  medicine: ["wisdom", false, false],
  diplomacy: ["charisma", false, false],
  deception: ["charisma", false, false],
  fortitude: ["constitution", false, false],
  stealth: ["dexterity", false, true],
  war: ["intelligence", true, false],
  initiative: ["dexterity", false, false],
  intimidation: ["charisma", false, false],
  insight: ["wisdom", false, false],
  investigation: ["intelligence", false, false],
  gambling: ["charisma", true, false],
  thievery: ["dexterity", true, true],
  fight: ["strength", false, false],
  mysticism: ["intelligence", true, false],
  nobility: ["intelligence", true, false],
  craft: ["intelligence", true, false],
  perception: ["wisdom", false, false],
  piloting: ["dexterity", true, false],
  aim: ["dexterity", false, false],
  reflexes: ["dexterity", false, false],
  religion: ["wisdom", true, false],
  survival: ["wisdom", false, false],
  will: ["wisdom", false, false],
};

describe("skills × Tabela 2-1 do livro", () => {
  test("cobre exatamente as perícias do livro", () => {
    expect(Object.keys(skills).sort()).toEqual(Object.keys(BOOK_TABLE).sort());
  });

  test.each(Object.entries(BOOK_TABLE))(
    "%s confere com a tabela",
    (id, [attribute, trainedOnly, armorPenalty]) => {
      expect(skills[id].attribute).toBe(attribute);
      expect(Boolean(skills[id].trainedOnly)).toBe(trainedOnly);
      expect(Boolean(skills[id].armorPenalty)).toBe(armorPenalty);
    },
  );
});

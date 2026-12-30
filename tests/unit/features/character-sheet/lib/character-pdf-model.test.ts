import { buildCharacterPdfModel } from "@/features/character-sheet/lib/character-pdf-model.ts";
import { makeSheetCharacter } from "@/tests/fixtures/sheet-character.ts";

describe("features/character-sheet/lib/character-pdf-model.ts", () => {
  describe(".buildCharacterPdfModel()", () => {
    test("Com um mago de 1º nível, traz atributos, perícias e ataques", () => {
      const model = buildCharacterPdfModel(makeSheetCharacter());
      const skillById = (skillId: string) =>
        model.skills.find(({ id }) => id === skillId);

      expect(model.name).toBe("Aelindra");
      expect(
        model.attributes.find(({ id }) => id === "intelligence")!.value,
      ).toBe(4);
      expect(model.attacks).toEqual([
        expect.objectContaining({
          name: "Adaga",
          damage: "1d4",
          critical: "19",
        }),
      ]);
      expect(model.proficiencies).toEqual(["Armas Simples", "Armaduras Leves"]);
      expect(skillById("stealth")).toMatchObject({
        total: 4,
        halfLevel: 0,
        attributeBonus: 2,
        training: 2,
        other: 0,
      });
      expect(skillById("fortitude")).toMatchObject({
        total: 1,
        halfLevel: 0,
        attributeBonus: 1,
        training: 0,
        other: 0,
      });
    });

    test("Com um hynne, Atletismo mostra a Destreza que entra na conta", () => {
      const { skills } = buildCharacterPdfModel(
        makeSheetCharacter({ raceId: "hynne", flexibleAttributes: [] }),
      );

      expect(skills.find(({ id }) => id === "athletics")).toMatchObject({
        attributeLabel: "Destreza",
        attributeBonus: 3,
        other: 0,
      });
    });

    test("Com a evolução calculada, o atributo da perícia vem dela", () => {
      const { skills } = buildCharacterPdfModel(
        makeSheetCharacter({
          progressionSummary: {
            skillScores: { will: 1 },
            skillAttributes: { will: "charisma" },
          },
        }),
      );

      expect(skills.find(({ id }) => id === "will")!.attributeLabel).toBe(
        "Carisma",
      );
    });

    test("Com arma sem proficiência, o ataque perde 5", () => {
      const { attacks } = buildCharacterPdfModel(
        makeSheetCharacter({
          equipment: {
            armorId: "",
            shieldId: "",
            items: [
              { type: "weapon", id: "dagger", quantity: 1 },
              { type: "weapon", id: "longsword", quantity: 1 },
            ],
          },
        }),
      );

      expect(attacks[1]!.bonus).toBe(attacks[0]!.bonus! - 5);
    });

    test("Com armas mágicas e encantadas, soma os bônus de ataque e dano", () => {
      const character = makeSheetCharacter();

      character.draft = {
        ...character.draft,
        equipment: {
          ...character.draft.equipment,
          items: [
            {
              type: "weapon",
              id: "longsword",
              quantity: 1,
              enchantmentIds: ["formidavel"],
            },
            { type: "weapon", id: "cajado-do-poder", quantity: 1 },
          ],
        },
      };
      const [enchanted, staff] = buildCharacterPdfModel(character).attacks;
      const [plain] = buildCharacterPdfModel(makeSheetCharacter()).attacks;

      expect(enchanted!.damage).toBe("1d8+2");
      expect(staff!.damage).toBe("1d6+4/1d6+4");
      expect(staff!.bonus! - enchanted!.bonus!).toBe(2);
      expect(plain!.damage).toBe("1d4");
    });

    test("Com arma à distância usa Pontaria e ignora arma desconhecida", () => {
      const character = makeSheetCharacter({
        equipment: {
          armorId: "",
          shieldId: "",
          items: [
            { type: "weapon", id: "shortbow", quantity: 1 },
            { type: "weapon", id: "nao-existe", quantity: 1 },
          ],
        },
      });
      const { attacks, skills } = buildCharacterPdfModel(character);
      const totalOf = (skillId: string) =>
        skills.find(({ id }) => id === skillId)!.total;

      expect(totalOf("aim")).not.toBe(totalOf("fight"));
      expect(
        (attacks as { bonus: number | null }[]).map(({ bonus }) => bonus),
      ).toEqual([totalOf("aim")]);
    });

    test("Com magias conhecidas, informa o custo em PM do círculo", () => {
      const model = buildCharacterPdfModel(
        makeSheetCharacter({
          knownSpellsByClass: { arcanist: ["alarme", "bola-de-fogo"] },
        }),
      );

      expect(
        model.spells[0]!.spells.map(({ id, manaCost }) => [id, manaCost]),
      ).toEqual([
        ["alarme", 1],
        ["bola-de-fogo", 3],
      ]);
    });

    test("Com parceiro e montaria, separa os dois e resume os níveis alcançados", () => {
      const { partners } = buildCharacterPdfModel(
        makeSheetCharacter({
          progressionSummary: {
            classLevels: { arcanist: 1 },
            partnerEntries: [
              { id: "adepto", level: "veteran", skills: [] },
              { id: "cavalo", level: "beginner", mounted: true },
            ],
          },
        }),
      );

      expect(partners.map(({ kind }) => kind)).toEqual(["partner", "mount"]);
      expect(partners[0]!.badge).toBe("Veterano");
      expect(partners[0]!.description).toMatch(/Iniciante:.*Veterano:/);
      expect(partners[0]!.description).not.toMatch(/Mestre:/);
    });
  });
});

import { resolveSorcererBloodline } from "@/features/character-sheet/lib/rules/bloodlines.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

describe("features/character-sheet/lib/rules/bloodlines.js", () => {
  describe(".resolveSorcererBloodline()", () => {
    test("valida o tipo de dano da linhagem dracônica", () => {
      expect(
        resolveSorcererBloodline({
          bloodlineId: "draconic",
          characterChoices: { damageType: "fire" },
        }),
      ).toMatchObject({ valid: true, rules: { damageResistance: 5 } });
    });

    test("exige uma magia de 1º círculo para a linhagem feérica básica", () => {
      expect(resolveSorcererBloodline({ bloodlineId: "fey" }).valid).toBe(
        false,
      );
    });

    test("aceita magia divina de 1º círculo concedida pela linhagem feérica", () => {
      const spell = spells.find(
        (entry) =>
          entry.type === "divine" &&
          entry.circle === 1 &&
          ["enchantment", "illusion"].includes(entry.school),
      );

      expect(
        resolveSorcererBloodline({
          bloodlineId: "fey",
          characterChoices: { spellId: spell.id },
        }).valid,
      ).toBe(true);
    });

    test("exige que magias da herança rubra estejam entre as conhecidas", () => {
      const result = resolveSorcererBloodline({
        bloodlineId: "red",
        tier: "improved",
        classLevel: 6,
        characterChoices: {
          hasImprovedHeritage: true,
          tormentaPowerCount: 2,
          spellIds: ["alarme", "armadura-arcana"],
        },
        knownSpellIds: ["alarme"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "As magias da linhagem rubra devem estar entre as magias conhecidas do personagem.",
      );
    });

    test("exige uma magia por poder da Tormenta na herança rubra aprimorada", () => {
      expect(
        resolveSorcererBloodline({
          bloodlineId: "red",
          tier: "improved",
          characterChoices: {
            tormentaPowerCount: 2,
            spellIds: ["alarme"],
          },
        }).valid,
      ).toBe(false);
    });
  });
});

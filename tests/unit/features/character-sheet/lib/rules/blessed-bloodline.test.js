import {
  getBloodlineGrantedPowerIds,
  getBloodlineSpellAccess,
  getBloodlineTier,
  resolveSorcererBloodline,
} from "@/features/character-sheet/lib/rules/bloodlines.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";

const divine1 = spells.find(
  (spell) => spell.type === "divine" && spell.circle === 1,
).id;
const deityId = "khalmyr";
const powerId = deities[deityId].grantedPowers[0];
const arcane = spells
  .filter((spell) => spell.type === "arcane" && spell.circle === 1)
  .slice(0, 3)
  .map(({ id }) => id);
const classChoices = {
  arcanist: {
    magicPath: "sorcerer",
    bloodlineId: "blessed",
    bloodlineChoices: { deityId, spellId: divine1, powerId },
  },
};

describe("features/character-sheet/lib/rules/bloodlines.js", () => {
  describe(".resolveSorcererBloodline()", () => {
    test("exige deus maior, magia divina de 1º círculo e poder concedido", () => {
      expect(
        resolveSorcererBloodline({ bloodlineId: "blessed" }).errors,
      ).toEqual(
        expect.arrayContaining([
          "Escolha um deus maior para a linhagem abençoada.",
          "Escolha uma magia divina de 1º círculo.",
        ]),
      );
      expect(
        resolveSorcererBloodline({
          bloodlineId: "blessed",
          characterChoices: { deityId, spellId: divine1 },
        }).valid,
      ).toBe(true);
      expect(
        resolveSorcererBloodline({
          bloodlineId: "blessed",
          classLevel: 2,
          characterChoices: { deityId, spellId: divine1 },
        }).valid,
      ).toBe(false);
      expect(
        resolveSorcererBloodline({
          bloodlineId: "blessed",
          classLevel: 2,
          characterChoices: { deityId, spellId: divine1, powerId },
        }).valid,
      ).toBe(true);
    });

    test("a herança superior limita as magias pela Sabedoria", () => {
      const resolve = (superiorSpellIds, wisdom) =>
        resolveSorcererBloodline({
          bloodlineId: "blessed",
          tier: "superior",
          classLevel: 17,
          characterChoices: {
            deityId,
            spellId: divine1,
            powerId,
            hasImprovedHeritage: true,
            wisdom,
            superiorSpellIds,
          },
        });
      const divine3 = spells.find(
        (spell) => spell.type === "divine" && spell.circle === 3,
      ).id;

      expect(resolve({ 3: divine3 }, 3).valid).toBe(true);
      expect(resolve({ 3: divine3 }, 2).valid).toBe(false);
      expect(resolve({ 3: divine1 }, 3).valid).toBe(false);
    });
  });

  describe(".getBloodlineGrantedPowerIds()", () => {
    test("libera magias divinas conforme o patamar", () => {
      const circles = (tier) =>
        new Set(
          getBloodlineSpellAccess(classChoices, tier).allowedSpellIds.map(
            (id) =>
              spells.find((spell) => spell.id === id && spell.type === "divine")
                ?.circle,
          ),
        );

      expect(Math.max(...circles("basic"))).toBe(1);
      expect(Math.max(...circles("improved"))).toBe(3);
      expect(Math.max(...circles("superior"))).toBe(5);
      expect(getBloodlineTier(["improved-heritage"])).toBe("improved");
      expect(getBloodlineGrantedPowerIds(classChoices, 1)).toEqual([]);
      expect(getBloodlineGrantedPowerIds(classChoices, 2)).toEqual([powerId]);
    });
  });

  describe(".validateCharacterProgression()", () => {
    test("conta a magia divina como conhecida e valida a progressão", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "arcanist" }],
        attributes: { charisma: 2 },
        classChoices,
        knownSpellsByClass: { arcanist: arcane },
        preparedSpellsByClass: { arcanist: [] },
      });

      expect(result.errors).toEqual([]);
      expect(result.knownSpellIds).toContain(divine1);
    });

    test("o poder concedido da linhagem entra a partir do nível 2", () => {
      const result = validateCharacterProgression({
        levels: [{ classId: "arcanist" }, { classId: "arcanist" }],
        attributes: { charisma: 2, wisdom: 1 },
        classChoices,
        knownSpellsByClass: { arcanist: arcane.slice(0, 3) },
        preparedSpellsByClass: { arcanist: [] },
      });

      expect(result.bloodlineGrantedPowerIds).toEqual([powerId]);
      expect(result.effectiveAttributes.wisdom).toBe(1);
    });

    test("a herança superior soma +1 em Sabedoria", () => {
      const filler = Array.from({ length: 4 }, () => ({ classId: "arcanist" }));
      const levels = [
        { classId: "arcanist" },
        ...filler,
        { classId: "arcanist" },
        {
          classId: "arcanist",
          power: { type: "class", id: "improved-heritage" },
        },
        ...filler,
        { classId: "arcanist" },
        {
          classId: "arcanist",
          power: { type: "class", id: "superior-heritage" },
        },
      ];
      const result = validateCharacterProgression({
        levels,
        attributes: { charisma: 2, wisdom: 1 },
        classChoices,
        knownSpellsByClass: { arcanist: arcane.slice(0, 3) },
        preparedSpellsByClass: { arcanist: [] },
      });

      expect(result.effectiveAttributes.wisdom).toBe(2);
    });
  });
});

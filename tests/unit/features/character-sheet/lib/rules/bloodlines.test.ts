import {
  getBloodlineGrantedPowerIds,
  getBloodlineSpellAccess,
  getBloodlineTier,
  resolveSorcererBloodline,
  type BloodlineTier,
} from "@/features/character-sheet/lib/rules/bloodlines.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";

const deityId = "khalmyr";
const [powerId] = deities[deityId]!.grantedPowers;
const divineSpell = (circle: number) =>
  spells.find((spell) => spell.type === "divine" && spell.circle === circle)!
    .id;
const classChoices = {
  arcanist: {
    magicPath: "sorcerer",
    bloodlineId: "blessed",
    bloodlineChoices: { deityId, spellId: divineSpell(1), powerId },
  },
};

describe("features/character-sheet/lib/rules/bloodlines.ts", () => {
  describe(".getBloodlineTier()", () => {
    test("Com os poderes de herança escolhidos", () => {
      expect(getBloodlineTier([])).toBe("basic");
      expect(getBloodlineTier(["improved-heritage"])).toBe("improved");
      expect(getBloodlineTier(["improved-heritage", "superior-heritage"])).toBe(
        "superior",
      );
    });
  });

  describe(".getBloodlineSpellAccess()", () => {
    test("Com linhagem abençoada em cada patamar", () => {
      const access = (tier: BloodlineTier) =>
        getBloodlineSpellAccess(classChoices, tier).allowedSpellIds;
      expect(access("basic")).toContain(divineSpell(1));
      expect(access("basic")).not.toContain(divineSpell(3));
      expect(access("improved")).toContain(divineSpell(3));
      expect(access("improved")).not.toContain(divineSpell(5));
      expect(access("superior")).toContain(divineSpell(5));
    });

    test("Com linhagem feérica e sem linhagem que ensina magia", () => {
      const access = (bloodlineId: string) =>
        getBloodlineSpellAccess({
          arcanist: { bloodlineId, bloodlineChoices: { spellId: "alarme" } },
        });
      expect(access("fey")).toEqual({
        fixedSpellIds: ["alarme"],
        allowedSpellIds: ["alarme"],
      });
      expect(access("draconic")).toEqual({
        fixedSpellIds: [],
        allowedSpellIds: [],
      });
    });
  });

  describe(".getBloodlineGrantedPowerIds()", () => {
    test("Com linhagem abençoada a partir do 2º nível", () => {
      expect(getBloodlineGrantedPowerIds(classChoices, 1)).toEqual([]);
      expect(getBloodlineGrantedPowerIds(classChoices, 2)).toEqual([powerId]);
    });
  });

  describe(".resolveSorcererBloodline()", () => {
    test("Com linhagem ou patamar inválido", () => {
      expect(resolveSorcererBloodline({ bloodlineId: "nada" })).toEqual({
        valid: false,
        errors: ["Escolha uma linhagem sobrenatural válida."],
      });
      expect(
        resolveSorcererBloodline({
          bloodlineId: "draconic",
          // @ts-expect-error patamar que não existe
          tier: "nada",
        }),
      ).toEqual({ valid: false, errors: ["Patamar de linhagem inválido."] });
    });

    test("Com herança aprimorada ou superior sem nível suficiente", () => {
      const errors = (tier: BloodlineTier, classLevel: number) =>
        resolveSorcererBloodline({
          bloodlineId: "draconic",
          tier,
          classLevel,
          characterChoices: { damageType: "fire", hasImprovedHeritage: true },
        }).errors;
      expect(errors("improved", 5)).toEqual([
        "A herança aprimorada exige pelo menos 6 níveis de arcanista.",
      ]);
      expect(errors("improved", 6)).toEqual([]);
      expect(errors("superior", 10)).toEqual([
        "A herança superior exige pelo menos 11 níveis de arcanista.",
      ]);
      expect(errors("superior", 11)).toEqual([]);
    });

    test("Com tipo de dano da linhagem dracônica", () => {
      expect(
        resolveSorcererBloodline({
          bloodlineId: "draconic",
          characterChoices: { damageType: "fire" },
        }).valid,
      ).toBe(true);
      expect(
        resolveSorcererBloodline({
          bloodlineId: "draconic",
          characterChoices: { damageType: "nada" },
        }).errors,
      ).toEqual(["Escolha um tipo de dano válido para a linhagem dracônica."]);
    });

    test("Sem magia na linhagem feérica básica", () => {
      expect(resolveSorcererBloodline({ bloodlineId: "fey" }).valid).toBe(
        false,
      );
    });

    test("Com magia divina de 1º círculo na linhagem feérica", () => {
      const spell = spells.find(
        (entry) =>
          entry.type === "divine" &&
          entry.circle === 1 &&
          ["enchantment", "illusion"].includes(entry.school),
      );

      expect(
        resolveSorcererBloodline({
          bloodlineId: "fey",
          characterChoices: { spellId: spell!.id },
        }).valid,
      ).toBe(true);
    });

    test("Com magias desconhecidas na herança rubra", () => {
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

    test("Com menos magias que poderes da Tormenta na herança rubra", () => {
      const resolve = (spellIds: string[]) =>
        resolveSorcererBloodline({
          bloodlineId: "red",
          tier: "improved",
          classLevel: 6,
          characterChoices: { tormentaPowerCount: 2, spellIds },
          knownSpellIds: ["alarme", "armadura-arcana"],
        });
      expect(resolve(["alarme"]).errors).toEqual([
        "Escolha uma magia para cada poder da Tormenta que possuir.",
      ]);
      expect(resolve(["alarme", "alarme"]).errors).toEqual([
        "As magias escolhidas para a linhagem rubra devem ser diferentes.",
      ]);
      expect(resolve(["alarme", "armadura-arcana"]).valid).toBe(true);
    });

    test("Com deus maior, magia divina e poder concedido na linhagem abençoada", () => {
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
          characterChoices: { deityId, spellId: divineSpell(1) },
        }).valid,
      ).toBe(true);
      expect(
        resolveSorcererBloodline({
          bloodlineId: "blessed",
          classLevel: 2,
          characterChoices: { deityId, spellId: divineSpell(1) },
        }).valid,
      ).toBe(false);
      expect(
        resolveSorcererBloodline({
          bloodlineId: "blessed",
          classLevel: 2,
          characterChoices: { deityId, spellId: divineSpell(1), powerId },
        }).valid,
      ).toBe(true);
    });

    test("Com magias da herança superior limitadas pela Sabedoria", () => {
      const isValid = (
        superiorSpellIds: Record<string, string>,
        wisdom: number,
      ) =>
        resolveSorcererBloodline({
          bloodlineId: "blessed",
          tier: "superior",
          classLevel: 17,
          characterChoices: {
            deityId,
            spellId: divineSpell(1),
            powerId,
            hasImprovedHeritage: true,
            wisdom,
            superiorSpellIds,
          },
        }).valid;
      expect(isValid({ 3: divineSpell(3) }, 3)).toBe(true);
      expect(isValid({ 3: divineSpell(3) }, 2)).toBe(false);
      expect(isValid({ 3: divineSpell(1) }, 3)).toBe(false);
    });
  });
});

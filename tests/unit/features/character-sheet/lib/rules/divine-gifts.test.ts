import {
  getDivineGiftEffects,
  getMiracleCircle,
  validateDivineGiftChoice,
} from "@/features/character-sheet/lib/rules/divine-gifts.ts";
import { divineGifts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import type { PowerChoiceOptions } from "@/features/character-sheet/lib/rules/progression.ts";

describe("features/character-sheet/lib/rules/divine-gifts.ts", () => {
  describe(".getDivineGiftEffects()", () => {
    test("Com status divino, soma Defesa, PM, PV, resistência e perícias", () => {
      expect(
        getDivineGiftEffects(3, [
          { id: "dadiva-defesa-divina" },
          { id: "dadiva-essencia-divina" },
          { id: "dadiva-vigor-divino" },
          { id: "dadiva-resiliencia-divina" },
          { id: "dadiva-intuicao-divina" },
          { id: "dadiva-aptidao-divina", options: { skillId: "religion" } },
        ]),
      ).toEqual({
        defense: 2,
        mana: 3,
        hitPoints: 30,
        savingThrows: 2,
        skillBonuses: { insight: 3, religion: 5 },
      });
    });

    test("Sem status divino", () => {
      expect(getDivineGiftEffects(0, [{ id: "dadiva-defesa-divina" }])).toEqual(
        {
          defense: 0,
          mana: 0,
          hitPoints: 0,
          savingThrows: 0,
          skillBonuses: {},
        },
      );
    });
  });

  describe(".validateDivineGiftChoice()", () => {
    const validate = (
      giftId: string,
      options: PowerChoiceOptions,
      context: Parameters<typeof validateDivineGiftChoice>[2],
    ) => validateDivineGiftChoice(divineGifts[giftId]!, options, context);

    test("Sem status divino ou acima do limite de dádivas", () => {
      const giftId = "dadiva-defesa-divina";

      expect(validate(giftId, {}, { status: 0 })).toMatch(/deus menor/);
      expect(validate(giftId, {}, { status: 1 })).toBeNull();
      expect(
        validate(
          giftId,
          {},
          { status: 1, previousChoices: [{ id: "a" }, { id: "b" }] },
        ),
      ).toMatch(/no máximo 2/);
    });

    test("Aptidão Divina com perícia de combate, repetida e diferente", () => {
      const giftId = "dadiva-aptidao-divina";
      const context = {
        status: 2,
        previousChoices: [{ id: giftId, options: { skillId: "religion" } }],
      };

      expect(validate(giftId, { skillId: "fight" }, context)).toMatch(
        /Luta e Pontaria/,
      );
      expect(validate(giftId, { skillId: "religion" }, context)).toMatch(
        /diferente/,
      );
      expect(validate(giftId, { skillId: "stealth" }, context)).toBeNull();
    });

    test("Aprimoramento Divino sem atributo e com atributo válido", () => {
      const giftId = "dadiva-aprimoramento-divino";

      expect(validate(giftId, {}, { status: 2 })).toBe(
        "Escolha o atributo que receberá +1.",
      );
      expect(
        validate(giftId, { attributeId: "wisdom" }, { status: 2 }),
      ).toBeNull();
    });

    test("Ampliar Conhecimento com uma a três perícias não treinadas", () => {
      const giftId = "dadiva-ampliar-conhecimento";
      const run = (...skillIds: string[]) =>
        validate(
          giftId,
          { skillIds },
          { status: 1, trainedSkills: ["religion"] },
        );
      const message = "Escolha de uma a três perícias ainda não treinadas.";

      expect(run("stealth")).toBeNull();
      expect(run("stealth", "war", "medicine")).toBeNull();
      expect(run()).toBe(message);
      expect(run("stealth", "war", "medicine", "nobility")).toBe(message);
      expect(run("stealth", "stealth")).toBe(message);
      expect(run("religion")).toBe(message);
    });

    test("Milagre com magia divina dentro e fora do círculo alcançado", () => {
      const giftId = "dadiva-milagre";
      const firstMiracle = { status: 3 };
      const secondMiracle = { status: 3, previousChoices: [{ id: giftId }] };

      expect(validate(giftId, { spellId: "bencao" }, firstMiracle)).toBeNull();
      expect(validate(giftId, { spellId: "nao-existe" }, firstMiracle)).toMatch(
        /até 1º círculo/,
      );
      // Magia arcana e magia de 2º círculo.
      expect(
        validate(giftId, { spellId: "armadura-arcana" }, firstMiracle),
      ).toMatch(/Milagre/);
      expect(validate(giftId, { spellId: "condicao" }, firstMiracle)).toMatch(
        /Milagre/,
      );
      expect(
        validate(giftId, { spellId: "condicao" }, secondMiracle),
      ).toBeNull();
    });
  });

  describe(".getMiracleCircle()", () => {
    test("Com o número de Milagres limitado pelo status", () => {
      const miracle = { id: "dadiva-milagre" };

      expect(getMiracleCircle(3, [{ id: "dadiva-vigor-divino" }])).toBe(0);
      expect(getMiracleCircle(3, [miracle, miracle])).toBe(2);
      expect(getMiracleCircle(1, [miracle, miracle])).toBe(1);
    });
  });
});

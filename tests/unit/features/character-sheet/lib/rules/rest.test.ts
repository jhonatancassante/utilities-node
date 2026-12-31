import {
  applyRest,
  calculateRest,
  type RestChoices,
  type RestContext,
} from "@/features/character-sheet/lib/rules/rest.ts";
import { initialVitals } from "@/features/character-sheet/lib/vitals.ts";

const rest = (
  context: Partial<RestContext> = {},
  choices: Partial<RestChoices> = {},
) =>
  calculateRest(
    { level: 7, abilities: [], itemIds: [], ...context },
    {
      conditionId: "normal",
      toggled: {},
      foodId: "",
      familyAllies: 0,
      extraHitPoints: 0,
      extraMana: 0,
      ...choices,
    },
  );
const recovery = (...args: Parameters<typeof rest>) => {
  const { hitPoints, mana } = rest(...args);

  return [hitPoints, mana];
};

describe("features/character-sheet/lib/rules/rest.ts", () => {
  describe(".calculateRest()", () => {
    test("Recupera conforme a condição", () => {
      // 7º nível ao relento: 3 PV e 3 PM, o exemplo do livro (p. 106).
      expect(recovery({}, { conditionId: "bad" })).toEqual([3, 3]);
      expect(recovery()).toEqual([7, 7]);
      expect(recovery({}, { conditionId: "comfortable" })).toEqual([14, 14]);
      expect(recovery({}, { conditionId: "luxurious" })).toEqual([21, 21]);
    });

    test("Cuidados, comida, histórias e ajuste somam por nível", () => {
      expect(
        recovery(
          {},
          {
            foodId: "fish-soup",
            toggled: { "prolonged-care": true, "campfire-story": true },
            extraHitPoints: -2,
          },
        ),
      ).toEqual([12, 21]);
      expect(
        recovery(
          { abilities: ["artificial-creature", "chassis-sucata"] },
          { toggled: { "prolonged-care": true } },
        ),
      ).toEqual([21, 7]);
    });

    test("Habilidades mudam a categoria sozinhas, até luxuosa", () => {
      expect(recovery({ abilities: ["stoic"] })).toEqual([14, 14]);
      expect(
        recovery(
          { abilities: ["stoic", "page"] },
          { conditionId: "comfortable" },
        ),
      ).toEqual([21, 21]);
      expect(recovery({ abilities: ["heritage-vitalia"] })).toEqual([14, 7]);
      expect(
        recovery({ abilities: ["descanso-natural"] }, { conditionId: "bad" }),
      ).toEqual([14, 14]);
      expect(
        recovery({ abilities: ["rustic-life"] }, { conditionId: "bad" }),
      ).toEqual([7, 7]);
    });

    test("Quem não dorme ignora a condição e a comida", () => {
      const golem = { abilities: ["artificial-creature", "stoic"] };

      expect(
        recovery(golem, {
          conditionId: "luxurious",
          foodId: "adventurer-meal",
        }),
      ).toEqual([7, 7]);
      expect(rest(golem).unaffected).toBe(true);
    });

    test("Sono ruim baixa uma categoria e, em condição ruim, deixa 1 e 1", () => {
      const old = { ageComplications: ["bad-sleep"] };

      expect(recovery(old)).toEqual([3, 3]);
      expect(recovery(old, { conditionId: "bad" })).toEqual([1, 1]);
    });

    test("Sem água não recupera PM; em cidade, o devoto de Allihanna nada", () => {
      expect(
        recovery(
          { abilities: ["amphibious-transformation"] },
          { toggled: { "without-water": true } },
        ),
      ).toEqual([7, 0]);
      expect(
        recovery(
          { deityId: "allihanna" },
          { toggled: { "large-community": true } },
        ),
      ).toEqual([0, 0]);
    });

    test("Conforto Familiar dá temporários, contando o próprio personagem", () => {
      // Três veteranos com o poder: 18 PV e 6 PM (Heróis de Arton, p. 93).
      expect(
        rest({ abilities: ["conforto-familiar"] }, { familyAllies: 2 }),
      ).toMatchObject({ temporaryHitPoints: 18, temporaryMana: 6 });
      expect(rest({ abilities: ["conforto-familiar"] })).toMatchObject({
        temporaryHitPoints: 0,
        temporaryMana: 0,
      });
    });
  });

  describe(".applyRest()", () => {
    test("Não passa do total e acaba com os temporários e os efeitos", () => {
      expect(
        applyRest(
          {
            ...initialVitals,
            hitPointsLost: 10,
            manaLost: 3,
            temporaryHitPoints: 5,
            temporaryMana: 5,
            activeEffects: ["rage"],
          },
          rest(),
          20,
        ),
      ).toEqual({ ...initialVitals, hitPointsLost: 3 });
    });
  });
});

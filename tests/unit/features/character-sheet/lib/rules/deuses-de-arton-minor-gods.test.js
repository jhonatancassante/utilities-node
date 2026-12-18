import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import {
  divineChallenges,
  divineGifts,
  getDivineChallenge,
  maxDivineGifts,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.js";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { canChooseDeity } from "@/features/character-sheet/lib/rules/choices.js";
import {
  getMinorDeityMana,
  getRequiredGrantedPowerCount,
} from "@/features/character-sheet/lib/rules/devotion.js";
import {
  getDivineGiftEffects,
  validateDivineGiftChoice,
} from "@/features/character-sheet/lib/rules/divine-gifts.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";

describe("features/character-sheet/lib/rules/divine-gifts.js", () => {
  describe(".validateDivineGiftChoice()", () => {
    describe("perfis dos vinte deuses", () => {});

    describe("deuses menores", () => {
      test("deuses menores só aceitam as raças e classes da lista", () => {
        const base = { gender: "female", classIds: ["rogue"] };

        expect(
          canChooseDeity({ ...base, deityId: "gwendolynn", raceId: "goblin" })
            .eligible,
        ).toBe(true);
        expect(
          canChooseDeity({
            ...base,
            classIds: ["warrior"],
            deityId: "gwendolynn",
            raceId: "dwarf",
          }).eligible,
        ).toBe(false);
        expect(
          canChooseDeity({
            ...base,
            deityId: "tibar",
            raceId: "dwarf",
            classIds: ["noble"],
          }).eligible,
        ).toBe(true);
      });

      test("exigem um único poder concedido e dão PM no lugar do segundo", () => {
        expect(
          getRequiredGrantedPowerCount({
            deity: deities.tibar,
            hasTwoPowers: true,
            fundamentalist: false,
          }),
        ).toBe(1);
        expect(
          getRequiredGrantedPowerCount({
            deity: deities.khalmyr,
            hasTwoPowers: true,
          }),
        ).toBe(2);
        expect(getMinorDeityMana(deities.mauziell, 10, true)).toBe(5);
        expect(getMinorDeityMana(deities.mauziell, 3, true)).toBe(3);
        expect(getMinorDeityMana(deities.mauziell, 10, false)).toBe(0);
        expect(getMinorDeityMana(deities.khalmyr, 10, true)).toBe(0);
      });

      test("clérigo de deus menor tem 1 poder e PM extra", () => {
        const run = (deityPowers, deityId = "tibar") =>
          validateCharacterProgression({
            levels: [{ classId: "cleric" }],
            attributes: { wisdom: 3, constitution: 1 },
            deity: deityId,
            deityPowers,
            selectedSpellIds: [],
          });
        const result = run(["incentivador-da-economia"]);

        expect(result.errors.join(" ")).not.toMatch(/poderes concedidos/);
        expect(
          run(["incentivador-da-economia", "liberdade-irrestrita"]).errors.join(
            " ",
          ),
        ).toMatch(/Liberdade|poder/);
      });
    });

    describe("jogando como deus menor", () => {
      test("o limite de dádivas é o dobro do status", () => {
        expect([1, 3, 5].map(maxDivineGifts)).toEqual([2, 6, 10]);
        expect(Object.keys(divineGifts)).toHaveLength(16);
      });

      test("dádivas exigem status e respeitam o limite", () => {
        const gift = divineGifts["dadiva-defesa-divina"];

        expect(validateDivineGiftChoice(gift, {}, { status: 0 })).toMatch(
          /deus menor/,
        );
        expect(
          validateDivineGiftChoice(
            gift,
            {},
            {
              status: 1,
              previousChoices: [{ id: "a" }, { id: "b" }],
            },
          ),
        ).toMatch(/no máximo 2/);
        expect(validateDivineGiftChoice(gift, {}, { status: 1 })).toBeNull();
      });

      test("Aptidão Divina é repetível para perícias diferentes; Milagre limita o círculo", () => {
        const aptitude = divineGifts["dadiva-aptidao-divina"];
        const miracle = divineGifts["dadiva-milagre"];

        expect(
          validateDivineGiftChoice(
            aptitude,
            { skillId: "fight" },
            { status: 2 },
          ),
        ).toMatch(/Luta e Pontaria/);
        expect(
          validateDivineGiftChoice(
            aptitude,
            { skillId: "religion" },
            {
              status: 2,
              previousChoices: [
                { id: aptitude.id, options: { skillId: "religion" } },
              ],
            },
          ),
        ).toMatch(/diferente/);
        expect(
          validateDivineGiftChoice(
            miracle,
            { spellId: "nao-existe" },
            { status: 3 },
          ),
        ).toMatch(/Milagre/);
      });

      test("efeitos: Defesa, PM, PV, resistência e perícias por status", () => {
        const effects = getDivineGiftEffects(3, [
          { id: "dadiva-defesa-divina" },
          { id: "dadiva-essencia-divina" },
          { id: "dadiva-vigor-divino" },
          { id: "dadiva-resiliencia-divina" },
          { id: "dadiva-intuicao-divina" },
          { id: "dadiva-aptidao-divina", options: { skillId: "religion" } },
        ]);

        expect(effects).toEqual({
          defense: 2,
          mana: 3,
          hitPoints: 30,
          savingThrows: 2,
          skillBonuses: { insight: 3, religion: 5 },
        });
        expect(
          getDivineGiftEffects(0, [{ id: "dadiva-defesa-divina" }]).defense,
        ).toBe(0);
      });

      test("progressão: dádivas só valem para deus menor e somam ao personagem", () => {
        const levels = [
          { classId: "warrior" },
          {
            classId: "warrior",
            power: { type: "gift", id: "dadiva-defesa-divina" },
          },
          {
            classId: "warrior",
            power: { type: "gift", id: "dadiva-vigor-divino" },
          },
        ];
        const base = { attributes: { strength: 2, constitution: 2 } };
        const god = validateCharacterProgression({
          ...base,
          levels,
          divineStatus: 2,
        });
        const mortal = validateCharacterProgression({
          ...base,
          levels,
          divineStatus: 0,
        });
        const plain = validateCharacterProgression({
          ...base,
          levels: levels.map(({ classId }) => ({ classId })),
          divineStatus: 2,
        });

        expect(god.errors).toEqual([]);
        expect(god.stats.defense).toBe(plain.stats.defense + 2);
        expect(god.stats.maximumHitPoints).toBe(
          plain.stats.maximumHitPoints + 20,
        );
        expect(mortal.valid).toBe(false);
      });

      test("deus menor perde a devoção", () => {
        const result = validateCharacterProgression({
          levels: [{ classId: "warrior" }],
          attributes: { strength: 2 },
          deity: "khalmyr",
          deityPowers: ["coragem-total"],
          divineStatus: 1,
        });

        expect(result.valid).toBe(false);
        expect(result.errors.join(" ")).toMatch(/devoto de si mesmo/);
      });

      test("Aprimoramento Divino exige status 2 e soma +1 no atributo", () => {
        const levels = (status) =>
          validateCharacterProgression({
            levels: [
              { classId: "warrior" },
              {
                classId: "warrior",
                power: {
                  type: "gift",
                  id: "dadiva-aprimoramento-divino",
                  options: { attributeId: "wisdom" },
                },
              },
            ],
            attributes: { wisdom: 1 },
            divineStatus: status,
          });

        expect(levels(1).valid).toBe(false);
        expect(levels(2).errors).toEqual([]);
        expect(levels(2).effectiveAttributes.wisdom).toBe(2);
      });

      test("desafios divinos cobrem toda a faixa de 2 a 15", () => {
        for (let total = 2; total <= 15; total += 1) {
          expect(getDivineChallenge(total - 3, 3)).toBeDefined();
        }
        expect(divineChallenges).toHaveLength(8);
        expect(getDivineChallenge(10, 5).id).toBe("curse");
        expect(getDivineChallenge(1, 1).id).toBe("none");
        expect(getDivineChallenge(6, 2).id).toBe("supplications");
      });
    });
  });

  describe("SOURCE_GODS_OF_ARTON", () => {
    test("os cinco Antigos Deuses são só consulta e não entram em `deities`", async () => {
      const { ancientGods } =
        await import("@/features/character-sheet/lib/rules/data/books/deuses-de-arton/ancient-gods.js");

      expect(ancientGods.map(({ id }) => id)).toEqual([
        "glorienn",
        "keenn",
        "ragnar",
        "tauron",
        "tilliann",
      ]);
      for (const god of ancientGods) {
        expect(deities[god.id]).toBeUndefined();
        expect(god.otherNames.length).toBeGreaterThan(0);
        expect(god.summary.length).toBeGreaterThan(40);
      }
    });

    test("os seis artefatos divinos estão no catálogo e a Holy Avenger dá +5 nas resistências", async () => {
      const { equipmentItems: items } =
        await import("@/features/character-sheet/lib/rules/data/items.js");
      const { calculateEquipmentEffects } =
        await import("@/features/character-sheet/lib/rules/equipment-use.js");
      const artifacts = items.filter(
        ({ category, source }) =>
          category === "artifact" && source === SOURCE_GODS_OF_ARTON,
      );

      expect(artifacts.map(({ id }) => id).sort()).toEqual([
        "chalice-of-the-gods",
        "holy-avenger",
        "laughing-armor",
        "purple-union-crown",
        "rector-robe",
        "rhumnam",
      ]);
      for (const artifact of artifacts) {
        expect(artifact.source).toBe(SOURCE_GODS_OF_ARTON);
        expect(artifact.effect.length).toBeGreaterThan(80);
      }

      const effects = calculateEquipmentEffects({
        equipment: {
          items: [{ type: "item", id: "holy-avenger", inUse: true }],
        },
      });

      expect(effects.skillBonuses).toMatchObject({
        fortitude: 5,
        reflexes: 5,
        will: 5,
      });
    });
  });
});

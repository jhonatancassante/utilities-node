import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import {
  getBroadDevotion,
  getBroadDevotionMana,
  getMinorDeityMana,
  getRequiredGrantedPowerCount,
  validateDevotionExtras,
} from "@/features/character-sheet/lib/rules/devotion.ts";

describe("features/character-sheet/lib/rules/devotion.ts", () => {
  describe(".getBroadDevotion()", () => {
    test("Com cada forma de culto e sem nenhuma", () => {
      expect(getBroadDevotion({ worshipPantheon: true })).toBe("pantheon");
      expect(getBroadDevotion({ worshipGood: true })).toBe("good");
      expect(getBroadDevotion({ worshipArton: true })).toBe("arton");
      expect(getBroadDevotion()).toBeNull();
    });
  });

  describe(".getBroadDevotionMana()", () => {
    test("Com +2 PM por patamar e sem devoção ampla", () => {
      expect(getBroadDevotionMana(null, 5)).toBe(0);
      expect(
        [1, 4, 5, 11, 20].map((level) =>
          getBroadDevotionMana("pantheon", level),
        ),
      ).toEqual([2, 2, 4, 6, 8]);
    });
  });

  describe(".validateDevotionExtras()", () => {
    test("Com mais de uma forma de devoção", () => {
      expect(
        validateDevotionExtras({
          classIds: ["cleric"],
          worshipPantheon: true,
          worshipGood: true,
        }),
      ).toEqual(["Escolha apenas uma forma de devoção."]);
    });

    test("Cultuando Arton sem ser druida ou junto de uma divindade", () => {
      expect(
        validateDevotionExtras({ classIds: ["druid"], worshipArton: true }),
      ).toEqual([]);
      expect(
        validateDevotionExtras({ classIds: ["cleric"], worshipArton: true }),
      ).toEqual(["A opção de cultuar Arton é exclusiva do Druida."]);
      expect(
        validateDevotionExtras({
          classIds: ["druid"],
          worshipArton: true,
          deityId: "allihanna",
        }),
      ).toEqual(["Escolha uma divindade ou uma forma de culto, não ambos."]);
    });

    test("Com poder extra ou dogma sem ser fundamentalista", () => {
      expect(
        validateDevotionExtras({
          classIds: ["cleric"],
          deityId: "khalmyr",
          fundamentalistPowerId: "foco-em-magia",
          fundamentalistDogmaKind: "priest",
        }),
      ).toEqual([
        "O poder extra só existe para fundamentalistas.",
        "O dogma só existe para fundamentalistas.",
      ]);
    });

    test("Fundamentalista sem divindade nem forma de devoção", () => {
      expect(
        validateDevotionExtras({ classIds: ["warrior"], fundamentalist: true }),
      ).toEqual([
        "Só é possível ser fundamentalista com uma divindade ou uma forma de devoção.",
      ]);
    });

    test("Fundamentalista do Panteão exige poder extra de combate ou destino", () => {
      const validate = (fundamentalistPowerId: string) =>
        validateDevotionExtras({
          classIds: ["cleric"],
          worshipPantheon: true,
          fundamentalist: true,
          fundamentalistPowerId,
        });

      expect(validate("")).toEqual([
        "Escolha o poder extra do fundamentalista.",
      ]);
      expect(validate("foco-em-magia")).toEqual([
        "O poder extra do fundamentalista deve ser de combate ou de destino.",
      ]);
      expect(validate("acuidade-com-arma")).toEqual([]);
    });

    test("Fundamentalista de Arton aceita poder geral de qualquer categoria", () => {
      expect(
        validateDevotionExtras({
          classIds: ["druid"],
          worshipArton: true,
          fundamentalist: true,
          fundamentalistPowerId: "foco-em-magia",
        }),
      ).toEqual([]);
    });

    test("Fundamentalista de uma divindade não recebe poder extra", () => {
      expect(
        validateDevotionExtras({
          classIds: ["cleric"],
          deityId: "khalmyr",
          fundamentalist: true,
          fundamentalistPowerId: "esquiva",
        }),
      ).toEqual([
        "O fundamentalista devoto de uma divindade recebe um poder concedido, não um poder extra.",
      ]);
    });

    test("Fundamentalista escolhe o dogma só quando a classe não o define", () => {
      const validate = (classId: string, fundamentalistDogmaKind: string) =>
        validateDevotionExtras({
          classIds: [classId],
          deityId: "azgher",
          fundamentalist: true,
          fundamentalistDogmaKind,
        });

      expect(validate("warrior", "")).toEqual([
        "Escolha o dogma fundamentalista (sacerdote, druida ou paladino).",
      ]);
      expect(validate("warrior", "paladin")).toEqual([]);
      // Azgher não tem dogma de druida.
      expect(validate("warrior", "druid")).toHaveLength(1);
      expect(validate("cleric", "")).toEqual([]);
      expect(validate("cleric", "paladin")).toEqual([
        "O dogma deve ser o da sua classe.",
      ]);
    });
  });

  describe(".getMinorDeityMana()", () => {
    test("Com PM no lugar do segundo poder, limitado ao nível", () => {
      // Sckhar tem status divino 5: 1 + 5 PM.
      expect(getMinorDeityMana(deities.sckhar, 20, true)).toBe(6);
      expect(getMinorDeityMana(deities.sckhar, 3, true)).toBe(3);
    });

    test("Com classe de um só poder ou deus maior", () => {
      expect(getMinorDeityMana(deities.sckhar, 10, false)).toBe(0);
      expect(getMinorDeityMana(deities.khalmyr, 10, true)).toBe(0);
    });
  });

  describe(".getRequiredGrantedPowerCount()", () => {
    test("Com deus maior, classe de dois poderes e fundamentalista", () => {
      const count = (
        options: Omit<
          Parameters<typeof getRequiredGrantedPowerCount>[0],
          "deity"
        >,
      ) => getRequiredGrantedPowerCount({ deity: deities.khalmyr, ...options });

      expect(count({ hasTwoPowers: false })).toBe(1);
      expect(count({ hasTwoPowers: true })).toBe(2);
      expect(count({ hasTwoPowers: true, fundamentalist: true })).toBe(3);
    });

    test("Com deus menor, sempre um único poder", () => {
      expect(
        getRequiredGrantedPowerCount({
          deity: deities.tibar,
          hasTwoPowers: true,
          fundamentalist: true,
        }),
      ).toBe(1);
    });
  });
});

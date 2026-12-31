import {
  adjust,
  changeHitPoints,
  changeMana,
  getAvailableMana,
  getDeathThreshold,
  getLifeStatus,
  initialVitals,
  isVitals,
  parseAdjustment,
  startTurn,
  toPoints,
} from "@/features/character-sheet/lib/vitals.ts";

describe("features/character-sheet/lib/vitals.ts", () => {
  describe(".parseAdjustment()", () => {
    test("Com sinal soma ou tira; sem sinal troca o valor", () => {
      expect(
        ["-5", " + 3 ", "−2", "–2"].map((text) => parseAdjustment(text)),
      ).toEqual([-5, 3, -2, -2].map((amount) => ({ amount, replaces: false })));
      expect(["5", "0", "1.000", "190000"].map(parseAdjustment)).toEqual(
        [5, 0, 1000, 190000].map((amount) => ({ amount, replaces: true })),
      );
      expect(adjust(900, { amount: 200, replaces: false })).toBe(1100);
      expect(adjust(900, { amount: 200, replaces: true })).toBe(200);
    });

    test("Com o que não é número", () => {
      expect(
        ["", "-", "+1.5", "1.00", "1,5", "1d6", "--5", "1234567"].map(
          parseAdjustment,
        ),
      ).toEqual(Array(8).fill(null));
    });
  });

  describe(".toPoints()", () => {
    test("Fica no que a ficha aceita ao abrir", () => {
      expect([-3, 7, 2e6].map(toPoints)).toEqual([0, 7, 999999]);
      const huge = changeHitPoints(
        changeHitPoints(initialVitals, -999999),
        -999999,
      );

      expect(isVitals(huge)).toBe(true);
    });
  });

  describe(".changeHitPoints()", () => {
    test("O dano gasta primeiro os temporários", () => {
      const vitals = { ...initialVitals, temporaryHitPoints: 3 };

      expect(changeHitPoints(vitals, -2)).toMatchObject({
        temporaryHitPoints: 1,
        hitPointsLost: 0,
      });
      expect(changeHitPoints(vitals, -5)).toMatchObject({
        temporaryHitPoints: 0,
        hitPointsLost: 2,
      });
    });

    test("A cura para no total, e o excesso só vira temporário com limite", () => {
      const vitals = { ...initialVitals, hitPointsLost: 4 };

      expect(changeHitPoints(vitals, 10)).toEqual(initialVitals);
      expect(changeHitPoints(vitals, 10, 20)).toMatchObject({
        hitPointsLost: 0,
        temporaryHitPoints: 6,
      });
      expect(changeHitPoints(vitals, 10, 2).temporaryHitPoints).toBe(2);
      // O limite da cura não tira temporários ganhos de outro jeito.
      expect(
        changeHitPoints({ ...vitals, temporaryHitPoints: 9 }, 10, 2)
          .temporaryHitPoints,
      ).toBe(9);
    });
  });

  describe(".changeMana()", () => {
    test("Gasta primeiro os temporários e conta com eles", () => {
      const vitals = { ...initialVitals, manaLost: 6, temporaryMana: 2 };

      expect(getAvailableMana(vitals, 10)).toBe(6);
      expect(changeMana(vitals, -5, 10)).toMatchObject({
        temporaryMana: 0,
        manaLost: 9,
      });
      expect(changeMana(vitals, 99, 10).manaLost).toBe(0);
    });

    test("Com o total menor do que o gasto, recupera a partir de zero", () => {
      const vitals = { ...initialVitals, manaLost: 20 };

      expect(getAvailableMana(vitals, 10)).toBe(0);
      expect(getAvailableMana(changeMana(vitals, 1, 10), 10)).toBe(1);
    });
  });

  describe(".startTurn()", () => {
    const turnEffect = (id: string, overrides = {}) => ({
      id,
      sustained: false,
      oneTurn: false,
      effect: {},
      ...overrides,
    });
    const aura = turnEffect("holy-aura", {
      sustained: true,
      effect: { turnHitPoints: 8 },
    });
    const vitals = {
      ...initialVitals,
      hitPointsLost: 10,
      activeEffects: ["holy-aura", "bulwark", "rage"],
    };

    test("Cobra o sustentado, cura e encerra o que durava um turno", () => {
      const effects = [aura, turnEffect("bulwark", { oneTurn: true })];

      expect(startTurn(vitals, effects, 5)).toEqual({
        ...vitals,
        hitPointsLost: 2,
        manaLost: 1,
        activeEffects: ["holy-aura", "rage"],
      });
    });

    test("Sem PM a aura acaba, e não cura", () => {
      const empty = { ...vitals, manaLost: 5 };

      expect(startTurn(empty, [aura], 5)).toEqual({
        ...empty,
        activeEffects: ["bulwark", "rage"],
      });
    });

    test("PV temporários de cada turno não se acumulam", () => {
      const trance = turnEffect("trance", {
        effect: { turnTemporaryHitPoints: 9 },
      });
      const after = (temporaryHitPoints: number) =>
        startTurn({ ...vitals, temporaryHitPoints }, [trance], 5)
          .temporaryHitPoints;

      expect([0, 4, 9, 12].map(after)).toEqual([9, 9, 9, 12]);
    });
  });

  describe(".getLifeStatus()", () => {
    test("Morre com –10 ou metade negativa do total, o que for mais baixo", () => {
      expect([12, 14, 20, 25, 30].map(getDeathThreshold)).toEqual([
        -10, -10, -10, -12, -15,
      ]);

      const statusAt = (current: number) =>
        getLifeStatus({ ...initialVitals, hitPointsLost: 14 - current }, 14);

      expect([1, 0, -9, -10].map(statusAt)).toEqual([
        "awake",
        "dying",
        "dying",
        "dead",
      ]);
    });
  });

  describe(".isVitals()", () => {
    test("Recusa o que quebraria as contas", () => {
      expect(isVitals({ ...initialVitals, activeEffects: ["rage"] })).toBe(
        true,
      );
      for (const broken of [
        {},
        { ...initialVitals, manaLost: -1 },
        { ...initialVitals, manaLost: 1.5 },
        { ...initialVitals, hitPointsLost: null },
        { ...initialVitals, temporaryMana: "3" },
        { ...initialVitals, activeEffects: [1] },
        { ...initialVitals, activeEffects: "rage" },
      ]) {
        expect(isVitals(broken)).toBe(false);
      }
    });
  });
});

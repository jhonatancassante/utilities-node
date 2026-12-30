import {
  getPackStats,
  getRarityStats,
  getSetProgress,
  getSummary,
} from "@/features/pokemon-pocket/lib/stats.ts";
import type { Booster } from "@/features/pokemon-pocket/lib/pocketdecks.ts";
import type { PocketCardItem } from "@/lib/client/api.ts";

const set = {
  id: "a1",
  boosters: [{ name: "Charizard" }, { name: "Mewtwo" }] as Booster[],
};

const cards = [
  {
    id: "a1-001",
    rarity: "◊",
    collected: true,
    boosters: [{ name: "Mewtwo" }],
  },
  { id: "a1-002", rarity: "◊", collected: false, boosters: [] },
  {
    id: "a1-003",
    rarity: "☆",
    collected: true,
    boosters: [{ name: "Charizard" }],
  },
  {
    id: "a1-004",
    rarity: "◊◊",
    collected: false,
    boosters: [{ name: "Wonder Pick" }],
  },
] as PocketCardItem[];

describe("features/pokemon-pocket/lib/stats.ts", () => {
  describe(".getSummary()", () => {
    test("Totais, faltantes e porcentagem", () => {
      expect(getSummary(cards)).toEqual({
        label: "Total",
        collected: 2,
        total: 4,
        missing: 2,
        percent: 50,
      });
    });

    test("Sem cartas", () => {
      expect(getSummary([])).toMatchObject({
        collected: 0,
        total: 0,
        missing: 0,
        percent: 0,
      });
    });
  });

  describe(".getRarityStats()", () => {
    test("Por raridade, da mais comum à mais rara", () => {
      expect(
        getRarityStats(cards).map((entry) => [
          entry.label,
          entry.collected,
          entry.total,
          entry.percent,
        ]),
      ).toEqual([
        ["◊", 1, 2, 50],
        ["◊◊", 0, 1, 0],
        ["☆", 1, 1, 100],
      ]);
    });

    test("Sem cartas", () => {
      expect(getRarityStats([])).toEqual([]);
    });
  });

  describe(".getPackStats()", () => {
    test("Cartas sem pacote específico contam em todos os pacotes", () => {
      const stats = getPackStats(cards, set);

      expect(
        stats.map((entry) => [entry.label, entry.collected, entry.total]),
      ).toEqual([
        ["Charizard", 1, 2],
        ["Mewtwo", 1, 2],
        ["Wonder Pick", 0, 1],
      ]);
    });

    test("Sem informar a coleção", () => {
      expect(getPackStats([cards[0]!], undefined)).toEqual([
        expect.objectContaining({ label: "Mewtwo", collected: 1, total: 1 }),
      ]);
    });
  });

  describe(".getSetProgress()", () => {
    // Ex.: `createCards("☆", 3, 1)` cria três cartas, com uma obtida.
    function createCards(rarity: string | null, total: number, obtained = 0) {
      return Array.from({ length: total }, (_, index) => ({
        rarity,
        collected: index < obtained,
      })) as PocketCardItem[];
    }

    test("Todas as cartas de ◊ completam a coleção, e o resto é extra", () => {
      const progress = getSetProgress([
        ...createCards("◊", 40, 40),
        ...createCards("◊◊", 30, 30),
        ...createCards("◊◊◊", 13, 13),
        ...createCards("◊◊◊◊", 5, 5),
        ...createCards("☆", 20, 8),
        ...createCards("☆☆", 10, 3),
        ...createCards("✹", 5, 2),
        ...createCards("Crown Rare", 2, 1),
      ]);

      expect(progress).toEqual({
        collected: 88,
        total: 88,
        extras: 14,
        percent: 100,
        isComplete: true,
        segments: [
          { rarity: "◊", count: 88 },
          { rarity: "☆", count: 8 },
          { rarity: "☆☆", count: 3 },
          { rarity: "✹", count: 2 },
          { rarity: "Crown Rare", count: 1 },
        ],
      });
    });

    test.each(["☆", "☆☆", "☆☆☆", "✹", "✹✹", "Crown Rare"])(
      "%s é extra, com o próprio grupo na barra",
      (rarity) => {
        expect(
          getSetProgress([
            ...createCards("◊", 2, 1),
            ...createCards(rarity, 3, 2),
          ]),
        ).toMatchObject({
          total: 2,
          extras: 2,
          segments: [
            { rarity: "◊", count: 1 },
            { rarity, count: 2 },
          ],
        });
      },
    );

    test("Extras não compensam as cartas de ◊ que faltam", () => {
      expect(
        getSetProgress([
          ...createCards("◊", 88, 86),
          ...createCards("☆", 20, 14),
        ]),
      ).toMatchObject({
        collected: 86,
        total: 88,
        extras: 14,
        percent: 97,
        isComplete: false,
      });
    });

    test("Coleção sem cartas de ◊ conta todas, sem extras", () => {
      expect(getSetProgress(createCards(null, 24, 6))).toEqual({
        collected: 6,
        total: 24,
        extras: 0,
        percent: 25,
        isComplete: false,
        segments: [{ rarity: "Cartas", count: 6 }],
      });
    });

    test("Raridade desconhecida, em uma coleção com ◊, é extra", () => {
      expect(
        getSetProgress([
          ...createCards("◊", 2, 1),
          ...createCards("Nova", 1, 1),
          ...createCards(null, 1, 1),
        ]),
      ).toMatchObject({
        extras: 2,
        segments: [
          { rarity: "◊", count: 1 },
          { rarity: "Outras", count: 2 },
        ],
      });
    });

    test("Faltando uma carta em 226, a porcentagem não chega a 100", () => {
      expect(getSetProgress(createCards("◊", 226, 225))).toMatchObject({
        percent: 99,
        isComplete: false,
      });
    });

    test("Sem cartas", () => {
      expect(getSetProgress([])).toEqual({
        collected: 0,
        total: 0,
        extras: 0,
        percent: 0,
        isComplete: false,
        segments: [],
      });
    });
  });
});

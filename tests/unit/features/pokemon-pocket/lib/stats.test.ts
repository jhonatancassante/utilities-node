import {
  getPackStats,
  getRarityStats,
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
});

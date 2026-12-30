import {
  COLLECTED_FILTERS,
  filterCards,
  formatCardCode,
  getCardBoosterNames,
  getCardImageUrl,
  getRarities,
  formatSetCode,
  sortSets,
} from "@/features/pokemon-pocket/lib/filters.ts";
import type { Booster } from "@/features/pokemon-pocket/lib/pocketdecks.ts";
import type { PocketCardItem } from "@/lib/client/api.ts";

const cards = [
  { id: "A1-001", name: "Bulbasauro", rarity: "Comum", collected: true },
  { id: "A1-002", name: "Ivysaur", rarity: "Incomum", collected: false },
  {
    id: "A1-003",
    name: "Venusaur ex",
    rarity: "Dois Diamantes",
    collected: false,
  },
  {
    id: "A1-004",
    name: "Pokémon Tipo Água",
    rarity: "Comum",
    collected: false,
  },
] as PocketCardItem[];

describe("features/pokemon-pocket/lib/filters.ts", () => {
  describe(".filterCards()", () => {
    test("Sem filtros", () => {
      expect(filterCards(cards)).toHaveLength(4);
    });

    test("Pesquisando pelo nome sem diferenciar acentos e maiúsculas", () => {
      expect(filterCards(cards, { query: "tipo agua" })).toEqual([cards[3]]);
    });

    test("Pesquisando pelo código da carta", () => {
      expect(filterCards(cards, { query: "a1-002" })).toEqual([cards[1]]);
    });

    test("Filtrando por raridade", () => {
      expect(filterCards(cards, { rarity: "Comum" })).toEqual([
        cards[0],
        cards[3],
      ]);
    });

    test("Filtrando as cartas que o usuário tem", () => {
      expect(
        filterCards(cards, { collected: COLLECTED_FILTERS.COLLECTED }),
      ).toEqual([cards[0]]);
    });

    test("Filtrando as cartas que faltam", () => {
      expect(
        filterCards(cards, { collected: COLLECTED_FILTERS.MISSING }),
      ).toHaveLength(3);
    });

    test("Combinando filtros", () => {
      expect(
        filterCards(cards, {
          rarity: "Comum",
          collected: COLLECTED_FILTERS.MISSING,
          query: "agua",
        }),
      ).toEqual([cards[3]]);
    });
  });

  describe(".getRarities()", () => {
    test("Sem repetir e em ordem alfabética", () => {
      expect(getRarities([...cards, { rarity: null }])).toEqual([
        "Comum",
        "Dois Diamantes",
        "Incomum",
      ]);
    });

    test("Símbolos do mais comum ao mais raro, desconhecidas no fim", () => {
      const rarityCards = [
        "Crown Rare",
        "✹✹",
        "☆",
        "Promo",
        "✹",
        "◊◊",
        "◊",
        "☆☆",
      ].map((rarity) => ({ rarity }));

      expect(getRarities(rarityCards)).toEqual([
        "◊",
        "◊◊",
        "☆",
        "☆☆",
        "✹",
        "✹✹",
        "Crown Rare",
        "Promo",
      ]);
    });
  });

  describe(".getCardImageUrl()", () => {
    test("Com imagem, usa a URL informada", () => {
      expect(getCardImageUrl({ image: "https://x/a1/001.webp" })).toBe(
        "https://x/a1/001.webp",
      );
    });

    test("Sem imagem", () => {
      expect(getCardImageUrl({ image: null })).toBeNull();
    });
  });

  describe(".formatCardCode()", () => {
    test("Mostra o código em maiúsculas", () => {
      expect(formatCardCode({ id: "a1-001" })).toBe("A1-001");
    });
  });

  describe(".formatSetCode()", () => {
    test("Mostra o código em maiúsculas", () => {
      expect(formatSetCode({ id: "a1a" })).toBe("A1A");
    });
  });

  describe(".getCardBoosterNames()", () => {
    const set = {
      boosters: [
        { name: "Pikachu" },
        { name: "Mewtwo" },
        { name: "Charizard" },
      ] as Booster[],
    };

    test("Carta presente em alguns pacotes", () => {
      expect(
        getCardBoosterNames(
          { boosters: [{ name: "Mewtwo" }] as Booster[] },
          set,
        ),
      ).toEqual(["Mewtwo"]);
    });

    test("Carta sem pacotes informados vale para todos os da coleção", () => {
      expect(getCardBoosterNames({ boosters: [] }, set)).toEqual([
        "Pikachu",
        "Mewtwo",
        "Charizard",
      ]);
    });

    test("Sem coleção", () => {
      expect(getCardBoosterNames({ boosters: [] })).toEqual([]);
    });
  });

  describe(".sortSets()", () => {
    test("Mais recentes primeiro, sem alterar a lista original", () => {
      const sets = [
        { id: "a1", release_date: "2024-10-30" },
        { id: "b1", release_date: "2025-09-30" },
        { id: "a1a", release_date: "2024-12-17" },
      ];

      expect(sortSets(sets).map((set) => set.id)).toEqual(["b1", "a1a", "a1"]);
      expect(sets[0]!.id).toBe("a1");
    });

    test("Mesma data desempata pelo código", () => {
      const sets = [
        { id: "a2", release_date: "2025-01-01" },
        { id: "a3", release_date: "2025-01-01" },
      ];

      expect(sortSets(sets).map((set) => set.id)).toEqual(["a3", "a2"]);
    });
  });
});

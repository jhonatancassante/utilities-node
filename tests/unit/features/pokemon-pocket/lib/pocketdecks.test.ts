import { jest } from "@jest/globals";
import { ServiceError } from "@/infra/errors.ts";
import {
  POCKETDECKS_EXPANSIONS_URL,
  fetchPocketSet,
  fetchPocketSets,
  getCollectionUrl,
  normalizeCard,
  normalizeSet,
} from "@/features/pokemon-pocket/lib/pocketdecks.ts";

afterEach(() => {
  jest.restoreAllMocks();
});

const set = {
  id: "a1",
  boosters: [
    { id: "a1-charizard", name: "Charizard" },
    { id: "a1-mewtwo", name: "Mewtwo" },
  ],
};

describe("features/pokemon-pocket/lib/pocketdecks.ts", () => {
  describe(".normalizeSet()", () => {
    test("Converte a expansão para o formato do banco", () => {
      expect(
        normalizeSet({
          id: "a1",
          name: "Genetic Apex",
          release_date: "2024-10-30",
          total_cards: 286,
          packs: [
            { id: "a1-charizard", name: "Charizard", image: "https://x/c" },
            { name: "Sem id" },
          ] as { id?: string; name: string }[],
        }),
      ).toEqual({
        id: "a1",
        name: "Genetic Apex",
        card_total: 286,
        release_date: "2024-10-30",
        boosters: [{ id: "a1-charizard", name: "Charizard" }],
      });
    });

    test.each([
      ["a2b", "Shining Revelry", ["Booster"]],
      ["pa", "Promo-A", ["Campaign", "Promo V1", "Shop"]],
      ["pb", "Promo-B", ["Booster"]],
    ])("%s tem um pacote só, com o nome da coleção", (id, name, packs) => {
      expect(
        normalizeSet({
          id,
          name,
          packs: packs.map((pack) => ({ id: `${id}-${pack}`, name: pack })),
        }).boosters,
      ).toEqual([{ id: `${id}-booster`, name }]);
    });

    test("Pacote único com nome próprio mantém o nome", () => {
      expect(
        normalizeSet({
          id: "a1a",
          name: "Mythical Island",
          packs: [{ id: "a1a-mew", name: "Mew" }],
        }).boosters,
      ).toEqual([{ id: "a1a-mew", name: "Mew" }]);
    });

    test("Com dados ausentes", () => {
      expect(normalizeSet({ id: "x", name: "X" })).toEqual({
        id: "x",
        name: "X",
        card_total: 0,
        release_date: null,
        boosters: [],
      });
    });
  });

  describe(".normalizeCard()", () => {
    const base = {
      id: "a1-001",
      name: "Bulbasaur",
      rarity: "◊",
      image: "https://x/a1/001.webp",
    };

    test("Carta de um pacote específico", () => {
      expect(normalizeCard({ ...base, pack: "Mewtwo" }, set)).toEqual({
        id: "a1-001",
        set_id: "a1",
        local_id: "001",
        name: "Bulbasaur",
        image: "https://x/a1/001.webp",
        rarity: "◊",
        boosters: [{ id: "a1-mewtwo", name: "Mewtwo" }],
      });
    });

    test("Pacote fora da lista da coleção gera um código a partir do nome", () => {
      expect(
        normalizeCard({ ...base, pack: "Wonder Pick" }, set).boosters,
      ).toEqual([{ id: "wonder-pick", name: "Wonder Pick" }]);
    });

    test("Carta compartilhada vale para todos os pacotes", () => {
      expect(
        normalizeCard({ ...base, pack: "Shared(Genetic Apex)" }, set).boosters,
      ).toEqual([]);
      expect(normalizeCard(base, set).boosters).toEqual([]);
    });

    test("Em coleção de pacote único, vale o pacote da coleção", () => {
      expect(
        normalizeCard(
          { id: "pa-001", pack: "Shop" },
          { id: "pa", boosters: [{ id: "pa-booster", name: "Promo-A" }] },
        ).boosters,
      ).toEqual([]);
    });

    test.each([
      ["☆", true, "✹"],
      ["☆☆", true, "✹✹"],
      ["☆", false, "☆"],
      ["☆☆", undefined, "☆☆"],
      [undefined, true, null],
    ])("Raridade %s com shiny %s vira %s", (rarity, shiny, expected) => {
      expect(normalizeCard({ ...base, rarity, shiny }, set).rarity).toBe(
        expected,
      );
    });

    test("Sem imagem, raridade e nome", () => {
      expect(normalizeCard({ id: "a1-002" }, set)).toMatchObject({
        name: "a1-002",
        image: null,
        rarity: null,
      });
    });
  });

  describe(".getCollectionUrl()", () => {
    test("Monta a URL do arquivo da coleção", () => {
      expect(getCollectionUrl("a1a")).toBe(
        "https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/refs/heads/main/data/v5/a1a/a1a.collection.min.json",
      );
    });
  });

  describe(".fetchPocketSets()", () => {
    test("Busca e normaliza as expansões", async () => {
      const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: async () => [{ id: "a1", name: "Genetic Apex", total_cards: 2 }],
      } as Response);

      const sets = await fetchPocketSets();

      expect(fetchMock.mock.calls[0]![0]).toBe(POCKETDECKS_EXPANSIONS_URL);
      expect(sets).toEqual([
        {
          id: "a1",
          name: "Genetic Apex",
          card_total: 2,
          release_date: null,
          boosters: [],
        },
      ]);
    });

    test("Quando o catálogo responde com erro", async () => {
      jest
        .spyOn(globalThis, "fetch")
        .mockResolvedValue({ ok: false, status: 404 } as Response);

      await expect(fetchPocketSets()).rejects.toThrow(ServiceError);
    });

    test("Quando o catálogo não responde", async () => {
      jest.spyOn(globalThis, "fetch").mockRejectedValue(new Error("timeout"));

      await expect(fetchPocketSets()).rejects.toThrow(ServiceError);
    });

    test("Quando o catálogo responde com dados inválidos", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: async () => {
          throw new SyntaxError("invalid");
        },
      } as unknown as Response);

      await expect(fetchPocketSets()).rejects.toThrow(ServiceError);
    });
  });

  describe(".fetchPocketSet()", () => {
    test("Busca as cartas da coleção em uma única requisição", async () => {
      const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: async () => [
          { id: "a1-001", name: "Bulbasaur", pack: "Mewtwo" },
          { id: "a1-002", name: "Ivysaur", pack: "Shared(Genetic Apex)" },
        ],
      } as Response);

      const cards = await fetchPocketSet(set);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0]![0]).toBe(getCollectionUrl("a1"));
      expect(cards.map((card) => card.id)).toEqual(["a1-001", "a1-002"]);
    });

    test("Com resposta que não é uma lista", async () => {
      jest
        .spyOn(globalThis, "fetch")
        .mockResolvedValue({ ok: true, json: async () => ({}) } as Response);

      expect(await fetchPocketSet(set)).toEqual([]);
    });
  });
});

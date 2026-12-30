import { jest } from "@jest/globals";
import database from "@/infra/database.ts";
import { NotFoundError, ServiceError } from "@/infra/errors.ts";
import pocketCollection from "@/models/pocket-collection.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.createPocketCatalog();
});

afterEach(() => {
  jest.restoreAllMocks();
});

// O model só lê `ok`, `status` e `json()` da resposta.
function respond(body: unknown) {
  return { ok: true, status: 200, json: async () => body } as Response;
}

// Simula o PocketDecks: lista de expansões e o arquivo da coleção "x1".
function mockPocketDecks({
  cardCount = 3,
  removedFromIndex = null,
}: { cardCount?: number; removedFromIndex?: number | null } = {}) {
  const cards = Array.from({ length: cardCount }, (_, index) => {
    const localId = String(index + 1).padStart(3, "0");
    return {
      id: `x1-${localId}`,
      name: `Carta ${localId}`,
      pack: index === 0 ? "Shared(Coleção X)" : "Pacote A",
      rarity: "◊",
      image: `https://images.example.com/x1/${localId}.webp`,
    };
  }).filter((_, index) => index !== removedFromIndex);

  return jest.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    const address = String(url);

    if (address.endsWith("/data/v5/expansions.min.json")) {
      return respond([
        {
          id: "x1",
          name: "Coleção X",
          release_date: "2025-01-01",
          total_cards: cardCount,
          packs: [{ id: "x1-a", name: "Pacote A" }],
        },
      ]);
    }

    if (address.endsWith("/data/v5/x1/x1.collection.min.json")) {
      return respond(cards);
    }

    return { ok: false, status: 404, json: async () => ({}) } as Response;
  });
}

describe("models/pocket-collection.ts", () => {
  describe(".listSets()", () => {
    test("Com o catálogo recente, não consulta o PocketDecks", async () => {
      const fetchMock = mockPocketDecks();
      const createdUser = await orchestrator.createUser();

      const sets = await pocketCollection.listSets(createdUser.id);

      expect(fetchMock).not.toHaveBeenCalled();
      expect(sets.map((set) => set.id)).toEqual(["T1"]);
    });

    test("Com o catálogo antigo, atualiza as coleções", async () => {
      const createdUser = await orchestrator.createUser();
      await database.query({
        text: `
          UPDATE
            pocket_sets
          SET
            updated_at = NOW() - interval '2 days'
        ;`,
      });
      const fetchMock = mockPocketDecks();

      const sets = await pocketCollection.listSets(createdUser.id);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(sets.map((set) => set.id)).toEqual(["T1", "x1"]);
      expect(sets[1]).toMatchObject({
        id: "x1",
        name: "Coleção X",
        card_total: 3,
        release_date: "2025-01-01",
        boosters: [{ id: "x1-a", name: "Pacote A" }],
        collected_count: 0,
      });
    });

    test("Com uma coleção que saiu da origem, não considera o catálogo vencido", async () => {
      await database.query({
        text: `
          UPDATE
            pocket_sets
          SET
            updated_at = NOW() - interval '9 days'
          WHERE
            id = 'T1'
        ;`,
      });
      const fetchMock = mockPocketDecks();

      await pocketCollection.listSets("00000000-0000-4000-8000-000000000000");

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test.each([
      ["fora do ar", () => Promise.reject(new Error("fora"))],
      [
        "com outro formato",
        () => Promise.resolve(respond([{ id: "x1", packs: {} }])),
      ],
    ])(
      "Com o catálogo antigo e o PocketDecks %s, mantém as coleções",
      async (_, answer) => {
        await database.query({
          text: `
          UPDATE
            pocket_sets
          SET
            updated_at = NOW() - interval '2 days'
        ;`,
        });
        jest.spyOn(console, "error").mockImplementation(() => {});
        jest.spyOn(globalThis, "fetch").mockImplementation(answer);

        const sets = await pocketCollection.listSets(
          "00000000-0000-4000-8000-000000000000",
        );

        expect(sets).toHaveLength(2);
      },
    );

    test("Com o catálogo vazio e o PocketDecks indisponível", async () => {
      await database.query({
        text: `
          DELETE FROM
            pocket_cards
        ;`,
      });
      await database.query({
        text: `
          DELETE FROM
            pocket_sets
        ;`,
      });
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({}),
      } as Response);

      await expect(pocketCollection.listSets("any")).rejects.toThrow(
        ServiceError,
      );

      await orchestrator.createPocketCatalog();
    });
  });

  describe(".findCardsBySet()", () => {
    test("Na primeira consulta, sincroniza as cartas", async () => {
      const createdUser = await orchestrator.createUser();
      const fetchMock = mockPocketDecks();
      await database.query({
        text: `
          INSERT INTO
            pocket_sets (id, name, card_total, boosters)
          VALUES
            ('x1', 'Coleção X', 3, '[{"id":"x1-a","name":"Pacote A"}]')
        ;`,
      });

      const result = await pocketCollection.findCardsBySet(
        "x1",
        createdUser.id,
      );

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(result.set.cards_synced_at).not.toBeNull();
      expect(result.cards.map((card) => card.id)).toEqual([
        "x1-001",
        "x1-002",
        "x1-003",
      ]);
      expect(result.cards[0]).toMatchObject({
        local_id: "001",
        rarity: "◊",
        boosters: [],
        collected: false,
      });
      // Pacote único: a carta usa o da coleção.
      expect(result.cards[1]!.boosters).toEqual([]);
    });

    test("Com coleção já sincronizada, não consulta o PocketDecks", async () => {
      const createdUser = await orchestrator.createUser();
      const fetchMock = mockPocketDecks();

      await pocketCollection.findCardsBySet("x1", createdUser.id);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    test("Com uma carta que saiu do catálogo, só mantém se alguém a marcou", async () => {
      const createdUser = await orchestrator.createUser();
      await pocketCollection.setCollected(createdUser.id, "x1-003", true);
      await pocketCollection.setCollected(createdUser.id, "x1-001", true);
      await database.query({
        text: `
          UPDATE
            pocket_sets
          SET
            cards_synced_at = NOW() - interval '2 days'
          WHERE
            id = 'x1'
        ;`,
      });
      mockPocketDecks({ removedFromIndex: 2 });

      let result = await pocketCollection.findCardsBySet("x1", createdUser.id);

      expect(result.cards.map(({ id, collected }) => [id, collected])).toEqual([
        ["x1-001", true],
        ["x1-002", false],
        ["x1-003", true],
      ]);

      await pocketCollection.setCollected(createdUser.id, "x1-003", false);
      await database.query({
        text: `
          UPDATE
            pocket_sets
          SET
            cards_synced_at = NOW() - interval '2 days'
          WHERE
            id = 'x1'
        ;`,
      });
      result = await pocketCollection.findCardsBySet("x1", createdUser.id);

      expect(result.cards.map((card) => card.id)).toEqual(["x1-001", "x1-002"]);

      const marks = await database.query({
        text: `
          SELECT
            card_id
          FROM
            user_pocket_cards
          WHERE
            user_id = $1
        ;`,
        values: [createdUser.id],
      });
      expect(marks.rows).toEqual([{ card_id: "x1-001" }]);
    });

    test("Com o PocketDecks devolvendo uma lista vazia, mantém as cartas", async () => {
      const createdUser = await orchestrator.createUser();
      await database.query({
        text: `
          UPDATE
            pocket_sets
          SET
            cards_synced_at = NOW() - interval '2 days'
          WHERE
            id = 'x1'
        ;`,
      });
      jest.spyOn(globalThis, "fetch").mockResolvedValue(respond([]));

      const result = await pocketCollection.findCardsBySet(
        "x1",
        createdUser.id,
      );

      expect(result.cards).toHaveLength(2);
    });

    test("Com o PocketDecks fora do ar, mantém as cartas salvas", async () => {
      const createdUser = await orchestrator.createUser();
      await database.query({
        text: `
          UPDATE
            pocket_sets
          SET
            cards_synced_at = NOW() - interval '2 days'
          WHERE
            id = 'x1'
        ;`,
      });
      jest.spyOn(console, "error").mockImplementation(() => {});
      jest.spyOn(globalThis, "fetch").mockRejectedValue(new Error("fora"));

      const result = await pocketCollection.findCardsBySet(
        "x1",
        createdUser.id,
      );

      expect(result.cards).toHaveLength(2);
    });
  });

  describe(".setCollected()", () => {
    test("Marcando e desmarcando, altera a contagem da coleção", async () => {
      const createdUser = await orchestrator.createUser();

      await pocketCollection.setCollected(createdUser.id, "T1-001", true);
      let [set] = await pocketCollection.listSets(createdUser.id);
      expect(set!.collected_count).toBe(1);

      await pocketCollection.setCollected(createdUser.id, "T1-001", false);
      [set] = await pocketCollection.listSets(createdUser.id);
      expect(set!.collected_count).toBe(0);
    });

    test("Com carta inexistente", async () => {
      const createdUser = await orchestrator.createUser();

      await expect(
        pocketCollection.setCollected(createdUser.id, "T1-999", true),
      ).rejects.toThrow(NotFoundError);
    });

    test("Com carta apagada durante a marcação", async () => {
      const createdUser = await orchestrator.createUser();
      const originalQuery = database.query;
      jest
        .spyOn(database, "query")
        .mockImplementationOnce(async (queryObject) => {
          const results = await originalQuery(queryObject);
          await originalQuery(`
            DELETE FROM
              pocket_cards
            WHERE
              id = 'T1-003'
          ;`);
          return results;
        });

      await expect(
        pocketCollection.setCollected(createdUser.id, "T1-003", true),
      ).rejects.toThrow(NotFoundError);
    });

    test("Com usuário inexistente", async () => {
      await expect(
        pocketCollection.setCollected(
          "00000000-0000-4000-8000-000000000000",
          "T1-001",
          true,
        ),
      ).rejects.toThrow(NotFoundError);
    });
  });
});

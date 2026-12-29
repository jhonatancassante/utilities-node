import { jest } from "@jest/globals";
import {
  fetchSetCards,
  fetchSets,
  updateCardCollected,
} from "@/features/pokemon-pocket/lib/api.ts";

function mockFetch() {
  return jest.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: jest.fn<() => Promise<unknown>>().mockResolvedValue({}),
  } as unknown as Response);
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("features/pokemon-pocket/lib/api.ts", () => {
  describe(".fetchSets()", () => {
    test("Consulta as coleções", async () => {
      const fetchMock = mockFetch();

      await fetchSets();

      expect(fetchMock.mock.calls[0]![0]).toBe(
        "/api/v1/entertainment/pokemon-pocket/sets",
      );
    });
  });

  describe(".fetchSetCards()", () => {
    test("Consulta as cartas codificando o código da coleção", async () => {
      const fetchMock = mockFetch();

      await fetchSetCards("a1/x");

      expect(fetchMock.mock.calls[0]![0]).toBe(
        "/api/v1/entertainment/pokemon-pocket/sets/a1%2Fx/cards",
      );
    });
  });

  describe(".updateCardCollected()", () => {
    test("Marca a carta por PATCH", async () => {
      const fetchMock = mockFetch();

      await updateCardCollected("a1-001", true);

      expect(fetchMock.mock.calls[0]![0]).toBe(
        "/api/v1/entertainment/pokemon-pocket/cards/a1-001",
      );
      expect(fetchMock.mock.calls[0]![1]).toMatchObject({
        method: "PATCH",
        body: JSON.stringify({ collected: true }),
      });
    });
  });
});

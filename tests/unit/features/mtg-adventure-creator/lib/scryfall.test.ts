import { jest } from "@jest/globals";

import {
  buildScryfallQuery,
  getAdventureCards,
  getCardImageUris,
  normalizeScryfallCard,
} from "@/features/mtg-adventure-creator/lib/scryfall.ts";

type Card = Parameters<typeof normalizeScryfallCard>[0];

const SLOT = { id: "problem", query: "(t:creature OR t:enchantment)" };

afterEach(() => {
  jest.restoreAllMocks();
});

describe("features/mtg-adventure-creator/lib/scryfall.ts", () => {
  describe(".buildScryfallQuery()", () => {
    test("Combina o filtro do papel com o idioma", () => {
      expect(buildScryfallQuery(SLOT, "pt")).toBe(
        "(t:creature OR t:enchantment) lang:pt",
      );
    });

    test("Exclui cartas já escolhidas pelo identificador Oracle e ignora os vazios", () => {
      expect(
        buildScryfallQuery(SLOT, "en", ["oracle-1", undefined, "oracle-2"]),
      ).toBe(
        "(t:creature OR t:enchantment) lang:en -oracleid:oracle-1 -oracleid:oracle-2",
      );
    });
  });

  describe(".getCardImageUris()", () => {
    test("Usa as imagens da primeira face quando a carta tem duas faces", () => {
      const imageUris = { large: "https://example.com/card.jpg" };
      const card = {
        card_faces: [{ image_uris: imageUris }, { image_uris: {} }],
      } as Card;

      expect(getCardImageUris(card)).toBe(imageUris);
    });
  });

  describe(".normalizeScryfallCard()", () => {
    test("Preserva o texto de ambientação da carta", () => {
      const card = {
        id: "card-id",
        oracle_id: "oracle-id",
        name: "Xorn",
        type_line: "Creature",
        flavor_text: "Xorns are native to the Elemental Plane of Earth.",
        lang: "en",
        scryfall_uri: "https://scryfall.com/card/example",
        image_uris: {
          grid: "https://example.com/card.webp",
        },
      };

      expect(normalizeScryfallCard(card, SLOT).flavorText).toBe(
        "Xorns are native to the Elemental Plane of Earth.",
      );
    });

    test("Combina o texto de ambientação das faces de uma carta dupla", () => {
      const card = {
        id: "card-id",
        oracle_id: "oracle-id",
        name: "Front // Back",
        type_line: "Creature // Creature",
        lang: "en",
        scryfall_uri: "https://scryfall.com/card/example",
        card_faces: [
          { flavor_text: "Flavor text from the front." },
          { flavor_text: "Flavor text from the back." },
        ],
        image_uris: {
          grid: "https://example.com/card.webp",
        },
      };

      expect(normalizeScryfallCard(card, SLOT).flavorText).toBe(
        "Flavor text from the front.\n\nFlavor text from the back.",
      );
    });

    test("Não inventa texto de ambientação quando a carta não possui um", () => {
      const card = {
        id: "card-id",
        oracle_id: "oracle-id",
        name: "Card without flavor text",
        type_line: "Creature",
        lang: "en",
        scryfall_uri: "https://scryfall.com/card/example",
        image_uris: {
          grid: "https://example.com/card.webp",
        },
      };

      expect(normalizeScryfallCard(card, SLOT).flavorText).toBeUndefined();
    });

    test("Prioriza nome e tipo impressos na edição localizada", () => {
      const card = {
        id: "card-id",
        oracle_id: "oracle-id",
        name: "English Name",
        printed_name: "Nome em português",
        type_line: "Creature",
        printed_type_line: "Criatura",
        printed_text: "Texto impresso em português.",
        oracle_text: "English rules text.",
        lang: "pt",
        scryfall_uri: "https://scryfall.com/card/example",
        image_uris: {
          grid: "https://example.com/card.webp",
        },
      };

      expect(normalizeScryfallCard(card, SLOT)).toMatchObject({
        name: "Nome em português",
        typeLine: "Criatura",
        language: "pt",
        slotId: "problem",
      });
    });

    test("Prioriza a imagem WebP grid", () => {
      const card = {
        id: "card-id",
        name: "WebP Card",
        type_line: "Creature",
        lang: "en",
        image_uris: {
          grid: "https://example.com/card-grid.webp",
          thumb: "https://example.com/card-thumb.webp",
        },
      } as Card;

      expect(normalizeScryfallCard(card, SLOT)).toMatchObject({
        thumbnailImage: "https://example.com/card-thumb.webp",
        expandedImage: "https://example.com/card-grid.webp",
      });
    });

    test("Usa a imagem WebP thumb quando grid não está disponível", () => {
      const card = {
        id: "card-id",
        name: "Fallback Card",
        type_line: "Creature",
        lang: "en",
        image_uris: {
          thumb: "https://example.com/card-thumb.webp",
        },
      } as Card;

      expect(normalizeScryfallCard(card, SLOT)).toMatchObject({
        thumbnailImage: "https://example.com/card-thumb.webp",
        expandedImage: "https://example.com/card-thumb.webp",
      });
    });

    test("Informa quando a carta não possui imagens WebP", () => {
      const card = {
        id: "card-id",
        name: "Card without WebP",
        type_line: "Creature",
        lang: "en",
        image_uris: {
          normal: "https://example.com/card.jpg",
          small: "https://example.com/card-small.jpg",
        },
      } as Card;

      expect(() => normalizeScryfallCard(card, SLOT)).toThrow(
        "A Scryfall não retornou uma imagem para esta carta.",
      );
    });
  });

  describe(".getAdventureCards()", () => {
    const readQuery = (url: Parameters<typeof fetch>[0]) =>
      new URL(url as string).searchParams.get("q")!;

    test("Sem carta em português, busca em inglês e não repete cartas", async () => {
      let count = 0;
      const fetchMock = jest
        .spyOn(globalThis, "fetch")
        .mockImplementation(async (url) => {
          if (count === 0 && readQuery(url).includes("lang:pt")) {
            return { ok: false, status: 404 } as Response;
          }
          count += 1;
          return {
            ok: true,
            json: async () => ({
              id: `card-${count}`,
              oracle_id: `oracle-${count}`,
              name: `Carta ${count}`,
              image_uris: { grid: "https://example.com/card.webp" },
            }),
          } as Response;
        });

      const cards = await getAdventureCards();

      expect(cards.map((card) => card.id)).toEqual([
        "card-1",
        "card-2",
        "card-3",
        "card-4",
        "card-5",
      ]);
      const queries = fetchMock.mock.calls.map(([url]) => readQuery(url));
      expect(queries).toHaveLength(6);
      expect(queries[1]).toContain("lang:en");
      expect(queries[2]).toContain("lang:pt -oracleid:oracle-1");
      expect(queries.at(-1)).toContain(
        "-oracleid:oracle-1 -oracleid:oracle-2 -oracleid:oracle-3 -oracleid:oracle-4",
      );
    });

    test("Com a Scryfall fora do ar, não tenta em inglês", async () => {
      const fetchMock = jest
        .spyOn(globalThis, "fetch")
        .mockResolvedValue({ ok: false, status: 503 } as Response);

      await expect(getAdventureCards()).rejects.toMatchObject({
        name: "ServiceError",
        message: "Não foi possível consultar a Scryfall.",
      });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });
});

import type { Booster } from "@/features/pokemon-pocket/lib/pocketdecks.ts";
import type { PocketCardItem, PocketSetItem } from "@/lib/client/api.ts";

type SetBoosters = { boosters?: Booster[] } | null;

export const COLLECTED_FILTERS = Object.freeze({
  ALL: "all",
  COLLECTED: "collected",
  MISSING: "missing",
});

function normalizeText(value: unknown) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

// Os códigos vêm em minúsculas (`a1-001`); na tela aparecem como `A1-001`.
export function formatCardCode(card: { id: string }) {
  return String(card.id).toUpperCase();
}

export function formatSetCode(set: { id: string }) {
  return String(set.id).toUpperCase();
}

export function getCardImageUrl(card: Pick<PocketCardItem, "image">) {
  return card.image || null;
}

// Do mais comum ao mais raro; raridades desconhecidas ficam no fim.
const RARITY_ORDER = [
  "◊",
  "◊◊",
  "◊◊◊",
  "◊◊◊◊",
  "☆",
  "☆☆",
  "☆☆☆",
  "✹",
  "✹✹",
  "Crown Rare",
];

function getRarityPosition(rarity: string) {
  const position = RARITY_ORDER.indexOf(rarity);

  return position === -1 ? RARITY_ORDER.length : position;
}

export function getRarities(cards: Pick<PocketCardItem, "rarity">[]) {
  return [
    ...new Set(
      cards
        .map((card) => card.rarity)
        .filter((rarity): rarity is string => Boolean(rarity)),
    ),
  ].sort(
    (a, b) =>
      getRarityPosition(a) - getRarityPosition(b) ||
      a.localeCompare(b, "pt-BR"),
  );
}

export function filterCards(
  cards: PocketCardItem[],
  {
    query = "",
    rarity = "",
    collected = COLLECTED_FILTERS.ALL,
  }: { query?: string; rarity?: string; collected?: string } = {},
) {
  const normalizedQuery = normalizeText(query);

  return cards.filter((card) => {
    if (rarity && card.rarity !== rarity) {
      return false;
    }

    if (collected === COLLECTED_FILTERS.COLLECTED && !card.collected) {
      return false;
    }

    if (collected === COLLECTED_FILTERS.MISSING && card.collected) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      normalizeText(card.name).includes(normalizedQuery) ||
      normalizeText(card.id).includes(normalizedQuery)
    );
  });
}

// Nomes dos pacotes em que a carta pode ser encontrada. Quando o catálogo não
// informa pacotes para a carta (`Shared`), ela vale para todos os pacotes da coleção.
export function getCardBoosterNames(
  card: Pick<PocketCardItem, "boosters">,
  set?: SetBoosters,
) {
  if (card.boosters?.length) {
    return card.boosters.map((booster) => booster.name);
  }

  return (set?.boosters || []).map((booster) => booster.name);
}

// Mais recentes primeiro (data de lançamento, depois código).
export function sortSets<
  Item extends Pick<PocketSetItem, "id" | "release_date">,
>(sets: Item[]) {
  return [...sets].sort(
    (a, b) =>
      String(b.release_date ?? "").localeCompare(
        String(a.release_date ?? ""),
      ) || b.id.localeCompare(a.id, "en"),
  );
}

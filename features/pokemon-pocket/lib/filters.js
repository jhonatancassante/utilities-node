export const COLLECTED_FILTERS = Object.freeze({
  ALL: "all",
  COLLECTED: "collected",
  MISSING: "missing",
});

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

// Os códigos vêm em minúsculas (`a1-001`); na tela aparecem como `A1-001`.
export function formatCardCode(card) {
  return String(card.id).toUpperCase();
}

export function formatSetCode(set) {
  return String(set.id).toUpperCase();
}

export function getCardImageUrl(card) {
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

function getRarityPosition(rarity) {
  const position = RARITY_ORDER.indexOf(rarity);

  return position === -1 ? RARITY_ORDER.length : position;
}

export function getRarities(cards) {
  return [...new Set(cards.map((card) => card.rarity).filter(Boolean))].sort(
    (a, b) =>
      getRarityPosition(a) - getRarityPosition(b) ||
      a.localeCompare(b, "pt-BR"),
  );
}

export function filterCards(
  cards,
  { query = "", rarity = "", collected = COLLECTED_FILTERS.ALL } = {},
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
export function getCardBoosterNames(card, set) {
  if (card.boosters?.length) {
    return card.boosters.map((booster) => booster.name);
  }

  return (set?.boosters || []).map((booster) => booster.name);
}

// Mais recentes primeiro (data de lançamento, depois código).
export function sortSets(sets) {
  return [...sets].sort(
    (a, b) =>
      String(b.release_date ?? "").localeCompare(
        String(a.release_date ?? ""),
      ) || b.id.localeCompare(a.id, "en"),
  );
}

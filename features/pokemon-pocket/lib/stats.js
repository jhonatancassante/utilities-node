import {
  getCardBoosterNames,
  getRarities,
} from "@/features/pokemon-pocket/lib/filters.js";

function toPercent(collected, total) {
  return total > 0 ? Math.round((collected / total) * 100) : 0;
}

function buildEntry(label, cards) {
  const collected = cards.filter((card) => card.collected).length;

  return {
    label,
    collected,
    total: cards.length,
    missing: cards.length - collected,
    percent: toPercent(collected, cards.length),
  };
}

// Totais gerais de uma lista de cartas.
export function getSummary(cards) {
  return buildEntry("Total", cards);
}

// Progresso por raridade, da mais comum à mais rara.
export function getRarityStats(cards) {
  return getRarities(cards).map((rarity) =>
    buildEntry(
      rarity,
      cards.filter((card) => card.rarity === rarity),
    ),
  );
}

// Progresso por pacote de uma coleção. Cartas sem pacote específico (`Shared`)
// contam em todos os pacotes; pacotes que só aparecem nas cartas vão no fim.
export function getPackStats(cards, set) {
  const names = (set?.boosters || []).map((booster) => booster.name);

  for (const card of cards) {
    for (const name of getCardBoosterNames(card, set)) {
      if (!names.includes(name)) {
        names.push(name);
      }
    }
  }

  return names.map((name) =>
    buildEntry(
      name,
      cards.filter((card) => getCardBoosterNames(card, set).includes(name)),
    ),
  );
}

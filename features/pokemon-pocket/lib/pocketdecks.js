import { ServiceError } from "@/infra/errors.js";

// Dados estáticos (JSON) do repositório PocketDecks/pokemon-tcg-pocket-cards,
// lidos em tempo de execução. Nada é copiado para este projeto.
export const POCKETDECKS_BASE_URL =
  "https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/refs/heads/main";
export const POCKETDECKS_EXPANSIONS_URL = `${POCKETDECKS_BASE_URL}/data/v5/expansions.min.json`;
const REQUEST_TIMEOUT_IN_MILLISECONDS = 20000;
const SHARED_PACK_PATTERN = /^shared\(.*\)$/i;

export function getCollectionUrl(setId) {
  return `${POCKETDECKS_BASE_URL}/data/v5/${encodeURIComponent(setId)}/${encodeURIComponent(setId)}.collection.min.json`;
}

async function requestPocketDecks(url) {
  let response;

  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MILLISECONDS),
    });
  } catch (error) {
    throw new ServiceError({
      cause: error,
      message: "Não foi possível consultar o catálogo do Pokémon TCG Pocket.",
      action: "Tente novamente em instantes.",
    });
  }

  if (!response.ok) {
    throw new ServiceError({
      message: `O catálogo do Pokémon TCG Pocket respondeu com o status ${response.status}.`,
      action: "Tente novamente em instantes.",
      context: { url, status: response.status },
    });
  }

  try {
    return await response.json();
  } catch (error) {
    throw new ServiceError({
      cause: error,
      message:
        "O catálogo do Pokémon TCG Pocket respondeu com dados inválidos.",
      action: "Tente novamente em instantes.",
    });
  }
}

function toPackId(name) {
  return String(name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeSet(expansion) {
  return {
    id: expansion.id,
    name: expansion.name,
    card_total: expansion.total_cards ?? 0,
    release_date: expansion.release_date || null,
    boosters: (expansion.packs || [])
      .filter((pack) => pack?.id)
      .map((pack) => ({
        id: String(pack.id),
        name: String(pack.name || pack.id),
      })),
  };
}

// `Shared(<coleção>)` significa que a carta vem em todos os pacotes da
// coleção; nesse caso devolvemos lista vazia e a tela usa os pacotes da coleção.
export function normalizeCard(card, set) {
  const packName = typeof card.pack === "string" ? card.pack.trim() : "";
  const isShared = !packName || SHARED_PACK_PATTERN.test(packName);
  const knownPack = (set.boosters || []).find(
    (booster) => booster.name === packName,
  );
  const localId = String(card.id).slice(String(set.id).length + 1);

  return {
    id: card.id,
    set_id: set.id,
    local_id: localId,
    name: card.name || card.id,
    image: card.image || null,
    rarity: card.rarity || null,
    boosters: isShared
      ? []
      : [{ id: knownPack?.id || toPackId(packName), name: packName }],
  };
}

export async function fetchPocketSets() {
  const expansions = await requestPocketDecks(POCKETDECKS_EXPANSIONS_URL);

  return (Array.isArray(expansions) ? expansions : []).map(normalizeSet);
}

export async function fetchPocketSet(set) {
  const cards = await requestPocketDecks(getCollectionUrl(set.id));

  return (Array.isArray(cards) ? cards : []).map((card) =>
    normalizeCard(card, set),
  );
}

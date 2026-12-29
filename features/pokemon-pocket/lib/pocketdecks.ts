import { ServiceError } from "@/infra/errors.ts";

// Dados estáticos (JSON) do repositório PocketDecks/pokemon-tcg-pocket-cards,
// lidos em tempo de execução. Nada é copiado para este projeto.
export const POCKETDECKS_BASE_URL =
  "https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/refs/heads/main";
export const POCKETDECKS_EXPANSIONS_URL = `${POCKETDECKS_BASE_URL}/data/v5/expansions.min.json`;
const REQUEST_TIMEOUT_IN_MILLISECONDS = 5 * 1000; // 5 segundos
const SHARED_PACK_PATTERN = /^shared\(.*\)$/i;

export type Booster = { id: string; name: string };

// O que o PocketDecks devolve: só os campos lidos aqui.
type Expansion = {
  id: string;
  name: string;
  total_cards?: number;
  release_date?: string;
  packs?: ({ id?: string; name?: string } | null)[];
};
type SourceCard = {
  id: string;
  name?: string;
  image?: string;
  rarity?: string;
  shiny?: boolean;
  pack?: unknown;
};

export type PocketSetSource = {
  id: string;
  name: string;
  card_total: number;
  release_date: string | null;
  boosters: Booster[];
};
export type PocketCardSource = {
  id: string;
  set_id: string;
  local_id: string;
  name: string;
  image: string | null;
  rarity: string | null;
  boosters: Booster[];
};

export function getCollectionUrl(setId: string) {
  return `${POCKETDECKS_BASE_URL}/data/v5/${encodeURIComponent(setId)}/${encodeURIComponent(setId)}.collection.min.json`;
}

async function requestPocketDecks(url: string): Promise<unknown> {
  let response: Response;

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

function toPackId(name: string) {
  return String(name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// A origem chama de "Booster" o pacote único de uma coleção e, na Promo-A, lista
// como pacotes as formas de obter as cartas (loja, missões...). Nos dois casos
// existe um pacote só, que recebe o nome da coleção.
function normalizeBoosters(expansion: Expansion): Booster[] {
  const packs = (expansion.packs || [])
    .filter((pack): pack is { id: string; name?: string } => Boolean(pack?.id))
    .map((pack) => ({
      id: String(pack.id),
      name: String(pack.name || pack.id),
    }));
  const isUnnamed = packs.length === 1 && packs[0]!.name === "Booster";
  const isPromo = packs.length > 0 && /^promo-/i.test(expansion.name);

  return isUnnamed || isPromo
    ? [{ id: `${expansion.id}-booster`, name: expansion.name }]
    : packs;
}

export function normalizeSet(expansion: Expansion): PocketSetSource {
  return {
    id: expansion.id,
    name: expansion.name,
    card_total: expansion.total_cards ?? 0,
    release_date: expansion.release_date || null,
    boosters: normalizeBoosters(expansion),
  };
}

// A origem usa ☆ também nas shiny e as separa só pelo campo `shiny`; no jogo
// elas são outra raridade, com símbolo próprio.
function normalizeRarity({ rarity, shiny }: SourceCard) {
  return (shiny ? rarity?.replaceAll("☆", "✹") : rarity) || null;
}

// `Shared(<coleção>)` significa que a carta vem em todos os pacotes da
// coleção; nesse caso, e quando a coleção tem um pacote só, devolvemos lista
// vazia e a tela usa os pacotes da coleção.
export function normalizeCard(
  card: SourceCard,
  set: Pick<PocketSetSource, "id" | "boosters">,
): PocketCardSource {
  const packName = typeof card.pack === "string" ? card.pack.trim() : "";
  const setBoosters = set.boosters || [];
  const isShared =
    !packName || SHARED_PACK_PATTERN.test(packName) || setBoosters.length === 1;
  const knownPack = setBoosters.find((booster) => booster.name === packName);
  const localId = String(card.id).slice(String(set.id).length + 1);

  return {
    id: card.id,
    set_id: set.id,
    local_id: localId,
    name: card.name || card.id,
    image: card.image || null,
    rarity: normalizeRarity(card),
    boosters: isShared
      ? []
      : [{ id: knownPack?.id || toPackId(packName), name: packName }],
  };
}

export async function fetchPocketSets() {
  const expansions = await requestPocketDecks(POCKETDECKS_EXPANSIONS_URL);

  return (Array.isArray(expansions) ? expansions : []).map(normalizeSet);
}

export async function fetchPocketSet(
  set: Pick<PocketSetSource, "id" | "boosters">,
) {
  const cards = await requestPocketDecks(getCollectionUrl(set.id));

  return (Array.isArray(cards) ? cards : []).map((card) =>
    normalizeCard(card, set),
  );
}

import { ServiceError } from "@/infra/errors.ts";

const SCRYFALL_API_URL = "https://api.scryfall.com";
// Uma lista curta e fixa, para conferir se o serviço responde.
export const SCRYFALL_CHECK_URL = SCRYFALL_API_URL + "/catalog/supertypes";
// A Scryfall recusa pedidos sem estes dois cabeçalhos.
export const SCRYFALL_HEADERS = {
  Accept: "application/json;q=0.9,*/*;q=0.8",
  "User-Agent": "Utilities-MTG-Adventure-Creator/1.0",
};
const REQUEST_INTERVAL_IN_MILLISECONDS = 100;
const REQUEST_TIMEOUT_IN_MILLISECONDS = 8 * 1000; // 8 segundos

type AdventureSlot = { id: string; query: string };
type ImageUris = Record<string, string | undefined>;

// Só os campos usados da resposta da Scryfall.
type ScryfallCard = {
  id: string;
  oracle_id?: string;
  name: string;
  printed_name?: string;
  type_line: string;
  printed_type_line?: string;
  flavor_text?: string;
  image_uris?: ImageUris;
  card_faces?: { image_uris?: ImageUris; flavor_text?: string }[];
  scryfall_uri?: string;
  lang: string;
};

export type AdventureCardItem = ReturnType<typeof normalizeScryfallCard>;

export const ADVENTURE_SLOTS = Object.freeze([
  {
    id: "problem",
    title: "O problema",
    description:
      "Algo que sempre existiu nesta região finalmente saiu do controle — ou surgiu de repente, sem que ninguém consiga explicar como.",
    query: "(t:creature OR t:enchantment)",
  },
  {
    id: "setting",
    title: "O cenário",
    description:
      "O lugar onde tudo acontece. Que segredos este território guarda e por que a aventura chegou até aqui?",
    query: "t:land -t:basic",
  },
  {
    id: "solution",
    title: "A solução",
    description:
      "Um objeto ou poder capaz de resolver a situação. Talvez ninguém precise dele de verdade, mas convenhamos: ir buscá-lo é muito mais interessante.",
    query: "(t:artifact OR t:sorcery)",
  },
  {
    id: "helper",
    title: "O ajudante",
    description:
      "Alguém que deseja ver o problema resolvido e pode oferecer ajuda — embora seus motivos nem sempre sejam tão simples.",
    query: "t:creature",
  },
  {
    id: "antagonist",
    title: "O antagonista",
    description:
      "Alguém que prefere que tudo continue como está — ou que tem muito a perder caso a situação seja resolvida.",
    query: "t:creature",
  },
]);

export function buildScryfallQuery(
  slot: Pick<AdventureSlot, "query">,
  language: string,
  excludedOracleIds: (string | null | undefined)[] = [],
) {
  const exclusions = excludedOracleIds
    .filter(Boolean)
    .map((oracleId) => "-oracleid:" + oracleId)
    .join(" ");

  return [slot.query, "lang:" + language, exclusions].filter(Boolean).join(" ");
}

export function getCardImageUris(
  card: Pick<ScryfallCard, "image_uris" | "card_faces">,
) {
  if (card.image_uris) {
    return card.image_uris;
  }

  const firstFace = card.card_faces?.find((face) => face.image_uris);
  return firstFace?.image_uris || null;
}

export function normalizeScryfallCard(
  card: ScryfallCard,
  slot: Pick<AdventureSlot, "id">,
) {
  const imageUris = getCardImageUris(card);
  const thumbnailImage = imageUris?.thumb || imageUris?.grid;
  const expandedImage = imageUris?.grid || imageUris?.thumb;

  if (!thumbnailImage || !expandedImage) {
    throw new ServiceError({
      message: "A Scryfall não retornou uma imagem para esta carta.",
      action: "Tente novamente em instantes.",
    });
  }

  const flavorText = card.card_faces
    ? card.card_faces
        .map((face) => face.flavor_text)
        .filter(Boolean)
        .join("\n\n")
    : card.flavor_text;

  return {
    id: card.id,
    oracleId: card.oracle_id,
    name: card.printed_name || card.name,
    typeLine: card.printed_type_line || card.type_line,
    flavorText,
    thumbnailImage,
    expandedImage,
    scryfallUri: card.scryfall_uri,
    language: card.lang,
    slotId: slot.id,
  };
}

async function waitForNextRequest() {
  await new Promise((resolve) =>
    setTimeout(resolve, REQUEST_INTERVAL_IN_MILLISECONDS),
  );
}

// `null` quando nenhuma carta combina com a pesquisa.
async function requestRandomCard(query: string): Promise<ScryfallCard | null> {
  const url = SCRYFALL_API_URL + "/cards/random?q=" + encodeURIComponent(query);

  try {
    const response = await fetch(url, {
      headers: SCRYFALL_HEADERS,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MILLISECONDS),
    });

    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`A Scryfall respondeu com o status ${response.status}.`);
    }
    return await response.json();
  } catch (error) {
    throw new ServiceError({
      cause: error,
      message: "Não foi possível consultar a Scryfall.",
      action: "Tente novamente em instantes.",
    });
  }
}

async function getRandomCardForSlot(
  slot: AdventureSlot,
  excludedOracleIds: string[],
) {
  const portugueseQuery = buildScryfallQuery(slot, "pt", excludedOracleIds);

  let card = await requestRandomCard(portugueseQuery);

  if (!card) {
    await waitForNextRequest();
    card = await requestRandomCard(
      buildScryfallQuery(slot, "en", excludedOracleIds),
    );
  }
  if (!card) {
    throw new ServiceError({
      message: "A Scryfall não encontrou uma carta para esta seleção.",
      action: "Tente novamente em instantes.",
    });
  }

  return normalizeScryfallCard(card, slot);
}

export async function getAdventureCards() {
  const cards: AdventureCardItem[] = [];
  const excludedOracleIds: string[] = [];

  for (const slot of ADVENTURE_SLOTS) {
    if (cards.length > 0) {
      await waitForNextRequest();
    }

    const card = await getRandomCardForSlot(slot, excludedOracleIds);
    cards.push(card);

    if (card.oracleId) {
      excludedOracleIds.push(card.oracleId);
    }
  }

  return cards;
}

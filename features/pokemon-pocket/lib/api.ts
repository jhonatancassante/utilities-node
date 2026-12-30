import requestAPI, {
  type PocketCardItem,
  type PocketSetCards,
  type PocketSetItem,
} from "@/lib/client/api.ts";

const BASE_PATH = "/api/v1/entertainment/pokemon-pocket";

export function fetchSets() {
  return requestAPI<PocketSetItem[]>(`${BASE_PATH}/sets`);
}

export function fetchSetCards(setId: string) {
  return requestAPI<PocketSetCards>(
    `${BASE_PATH}/sets/${encodeURIComponent(setId)}/cards`,
  );
}

export function updateCardCollected(cardId: string, collected: boolean) {
  return requestAPI<Pick<PocketCardItem, "id" | "collected" | "collected_at">>(
    `${BASE_PATH}/cards/${encodeURIComponent(cardId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ collected }),
    },
  );
}

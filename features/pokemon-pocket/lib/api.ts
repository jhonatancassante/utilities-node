import requestAPI from "@/lib/client/api.js";

const BASE_PATH = "/api/v1/entertainment/pokemon-pocket";

export function fetchSets() {
  return requestAPI(`${BASE_PATH}/sets`);
}

export function fetchSetCards(setId) {
  return requestAPI(`${BASE_PATH}/sets/${encodeURIComponent(setId)}/cards`);
}

export function updateCardCollected(cardId, collected) {
  return requestAPI(`${BASE_PATH}/cards/${encodeURIComponent(cardId)}`, {
    method: "PATCH",
    body: JSON.stringify({ collected }),
  });
}

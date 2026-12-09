import requestAPI from "@/lib/client/api.js";

const BASE_PATH = "/api/v1/characters";

export const SAVED_CHARACTERS_KEY = BASE_PATH;

export function fetchSavedCharacters() {
  return requestAPI(BASE_PATH);
}

export function fetchSavedCharacter(id) {
  return requestAPI(`${BASE_PATH}/${encodeURIComponent(id)}`);
}

// `content` é o JSON da ficha (o mesmo de "Exportar JSON").
export function createSavedCharacter(content) {
  return requestAPI(BASE_PATH, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function updateSavedCharacter(id, content) {
  return requestAPI(`${BASE_PATH}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ content }),
  });
}

export function deleteSavedCharacter(id) {
  return requestAPI(`${BASE_PATH}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

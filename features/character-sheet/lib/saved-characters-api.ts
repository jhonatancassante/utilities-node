import requestAPI, {
  type CharacterDetail,
  type CharacterItem,
} from "@/lib/client/api.ts";
import type { CharacterSnapshot } from "@/features/character-sheet/lib/character-file.ts";

const BASE_PATH = "/api/v1/characters";

export const SAVED_CHARACTERS_KEY = BASE_PATH;

export function fetchSavedCharacters() {
  return requestAPI<{ characters: CharacterItem[]; limit: number }>(BASE_PATH);
}

export function fetchSavedCharacter(id: string) {
  return requestAPI<CharacterDetail>(`${BASE_PATH}/${encodeURIComponent(id)}`);
}

// `content` é o JSON da ficha (o mesmo de "Exportar JSON").
export function createSavedCharacter(content: CharacterSnapshot) {
  return requestAPI<CharacterItem>(BASE_PATH, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function updateSavedCharacter(id: string, content: CharacterSnapshot) {
  return requestAPI<CharacterItem>(`${BASE_PATH}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ content }),
  });
}

export function deleteSavedCharacter(id: string) {
  return requestAPI<CharacterItem>(`${BASE_PATH}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

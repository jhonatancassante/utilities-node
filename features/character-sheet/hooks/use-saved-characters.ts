import useSWR from "swr";

import {
  SAVED_CHARACTERS_KEY,
  deleteSavedCharacter,
  fetchSavedCharacters,
} from "@/features/character-sheet/lib/saved-characters-api.ts";
import useUser from "@/hooks/use-user.ts";

// Personagens salvos da conta. Sem login (ou sem a feature), nada é buscado.
function useSavedCharacters() {
  const { user, isLoading: isUserLoading } = useUser();
  const enabled = Boolean(user?.features?.includes("read:character"));
  const { data, error, isLoading, mutate } = useSWR(
    enabled ? SAVED_CHARACTERS_KEY : null,
    fetchSavedCharacters,
    { revalidateOnFocus: false },
  );

  return {
    isLoggedIn: Boolean(user),
    isUserLoading,
    canSave: Boolean(user?.features?.includes("create:character")),
    characters: data?.characters ?? [],
    limit: data?.limit ?? null,
    isLoading: enabled && isLoading,
    error: error ?? null,
    refresh: () => mutate(),
    remove: async (id: string) => {
      await deleteSavedCharacter(id);
      await mutate();
    },
  };
}

export default useSavedCharacters;

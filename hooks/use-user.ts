import { useCallback, useMemo } from "react";
import useSWR, { useSWRConfig } from "swr";

import type { APIError, CurrentUser } from "@/lib/client/api.ts";
import useStoredValue from "@/hooks/use-stored-value.ts";
import {
  parseRememberedUser,
  REMEMBERED_USER_KEY,
} from "@/lib/client/remembered-user.ts";
import session from "@/lib/client/session.ts";

export const USER_KEY = "/api/v1/user";

const SWR_OPTIONS = Object.freeze({
  revalidateOnFocus: false,
  shouldRetryOnError: false,
});

/**
 * Fonte única do usuário autenticado no navegador.
 * Todas as telas compartilham a mesma chave do SWR e as mesmas opções.
 */
function useUser() {
  const { mutate } = useSWRConfig();
  const { data, error, isLoading } = useSWR<CurrentUser | null, APIError>(
    USER_KEY,
    session.getCurrentUser,
    SWR_OPTIONS,
  );

  const [rememberedText] = useStoredValue(REMEMBERED_USER_KEY);
  const rememberedUser = useMemo(
    () => parseRememberedUser(rememberedText),
    [rememberedText],
  );

  // Estável: o menu o usa num efeito.
  const refreshUser = useCallback(() => mutate(USER_KEY), [mutate]);

  return {
    user: data ?? null,
    // Quem entrou por último neste navegador, só até o servidor responder. Serve
    // para abrir a tela, nunca para autorizar: isso é sempre do servidor.
    expectedUser: isLoading ? rememberedUser : (data ?? null),
    error,
    isLoading,
    refreshUser,
    setUser: (updatedUser: CurrentUser) =>
      mutate(USER_KEY, updatedUser, { revalidate: false }),
    clearUser: () => mutate(USER_KEY, null, { revalidate: false }),
  };
}

export default useUser;

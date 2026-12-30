import { useCallback } from "react";

import useStoredValue from "@/hooks/use-stored-value.ts";

// Trava que impede marcar cartas sem querer. Começa bloqueada e a escolha é
// lembrada neste navegador.
function useCollectionLock(): [boolean, (isLocked: boolean) => void] {
  const [value, store] = useStoredValue("pocket-collection-locked");
  const setIsLocked = useCallback(
    (isLocked: boolean) => store(String(isLocked)),
    [store],
  );

  return [value !== "false", setIsLocked];
}

export default useCollectionLock;

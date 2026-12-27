import { useCallback, useMemo } from "react";

import { parseCharacterFile } from "@/features/character-sheet/lib/character-file.js";
import useStoredValue from "@/hooks/use-stored-value.js";

// Rascunho da ficha neste navegador (visitantes e logados): evita perder a
// ficha ao recarregar a página.
const STORAGE_KEY = "tormenta20:character-draft:v1";
function useLocalDraft() {
  const [raw, save] = useStoredValue(STORAGE_KEY);

  const stored = useMemo(() => {
    if (!raw) {
      return null;
    }

    const result = parseCharacterFile(raw);
    return result.ok ? result.snapshot : null;
  }, [raw]);

  const clear = useCallback(() => save(null), [save]);

  return { stored, save, clear };
}

export default useLocalDraft;

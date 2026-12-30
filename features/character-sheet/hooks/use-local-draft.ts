import { useCallback, useMemo } from "react";

import {
  buildCharacterSnapshot,
  parseCharacterFile,
  type SnapshotInput,
} from "@/features/character-sheet/lib/character-file.ts";
import useStoredValue from "@/hooks/use-stored-value.ts";

// Rascunho da ficha neste navegador (visitantes e logados): evita perder a
// ficha ao recarregar a página.
const STORAGE_KEY = "tormenta20:character-draft:v1";

function useLocalDraft() {
  const [raw, store] = useStoredValue(STORAGE_KEY);

  const { stored, savedId } = useMemo(() => {
    const result = raw ? parseCharacterFile(raw) : null;

    if (!result?.ok) {
      return { stored: null, savedId: null };
    }

    // Os rascunhos de antes deste campo não têm `savedId`.
    const { savedId = null }: { savedId?: string | null } = JSON.parse(raw!);
    return { stored: result.snapshot, savedId };
  }, [raw]);

  // `savedId`: o personagem da conta de onde vieram as mudanças, se houver.
  const save = useCallback(
    (input: SnapshotInput, savedId: string | null) =>
      store(JSON.stringify({ ...buildCharacterSnapshot(input), savedId })),
    [store],
  );
  const clear = useCallback(() => store(null), [store]);

  return { stored, savedId, save, clear };
}

export default useLocalDraft;

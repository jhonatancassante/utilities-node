import { useCallback, useMemo } from "react";

import {
  SOURCE_BASE_BOOK,
  allSourceIds,
} from "@/features/character-sheet/lib/rules/data/sources.ts";
import useStoredValue from "@/hooks/use-stored-value.ts";

// Livros que o usuário desligou nas listas de escolha deste navegador. Guarda
// só os desligados: livros novos nascem ligados. É uma conveniência por
// navegador (não entra na ficha).
const STORAGE_KEY = "tormenta20:disabled-sources:v1";
function parseDisabled(raw: string | null): string[] {
  try {
    // `JSON.parse(null)` devolve `null`: sem nada gravado, a lista é vazia.
    const parsed: unknown = JSON.parse(raw as string);

    return Array.isArray(parsed)
      ? parsed.filter(
          (id) => allSourceIds.includes(id) && id !== SOURCE_BASE_BOOK,
        )
      : [];
  } catch {
    return [];
  }
}

function useSourceFilter() {
  // No servidor e na hidratação tudo fica ligado: evita diferença de HTML.
  const [raw, store] = useStoredValue(STORAGE_KEY);
  const disabledSources = useMemo(() => parseDisabled(raw), [raw]);
  const enabledSources = useMemo(
    () => allSourceIds.filter((id) => !disabledSources.includes(id)),
    [disabledSources],
  );

  const toggleSource = useCallback(
    (sourceId: string) => {
      if (sourceId === SOURCE_BASE_BOOK || !allSourceIds.includes(sourceId)) {
        return;
      }

      const next = disabledSources.includes(sourceId)
        ? disabledSources.filter((id) => id !== sourceId)
        : [...disabledSources, sourceId];

      store(JSON.stringify(next));
    },
    [disabledSources, store],
  );

  return { enabledSources, disabledSources, toggleSource };
}

export default useSourceFilter;

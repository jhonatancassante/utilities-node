import { useCallback, useMemo, useSyncExternalStore } from "react";

import {
  SOURCE_BASE_BOOK,
  allSourceIds,
} from "@/features/character-sheet/lib/rules/data/sources.js";

// Livros que o usuário desligou nas listas de escolha deste navegador. Guarda
// só os desligados: livros novos nascem ligados. É uma conveniência por
// navegador (não entra na ficha) e o `localStorage` pode estar bloqueado, caso
// em que o filtro simplesmente não é lembrado.
const STORAGE_KEY = "tormenta20:disabled-sources:v1";
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readRaw() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parseDisabled(raw) {
  try {
    const parsed = JSON.parse(raw);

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
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const disabledSources = useMemo(() => parseDisabled(raw), [raw]);
  const enabledSources = useMemo(
    () => allSourceIds.filter((id) => !disabledSources.includes(id)),
    [disabledSources],
  );

  const toggleSource = useCallback(
    (sourceId) => {
      if (sourceId === SOURCE_BASE_BOOK || !allSourceIds.includes(sourceId)) {
        return;
      }

      const next = disabledSources.includes(sourceId)
        ? disabledSources.filter((id) => id !== sourceId)
        : [...disabledSources, sourceId];

      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        listeners.forEach((listener) => listener());
      } catch {
        // Sem armazenamento: o filtro vale só até recarregar a página.
      }
    },
    [disabledSources],
  );

  return { enabledSources, disabledSources, toggleSource };
}

export default useSourceFilter;

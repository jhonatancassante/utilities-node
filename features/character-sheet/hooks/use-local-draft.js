import { useCallback, useMemo, useSyncExternalStore } from "react";

import { parseCharacterFile } from "@/features/character-sheet/lib/character-file.js";

// Rascunho da ficha neste navegador (visitantes e logados): evita perder a
// ficha ao recarregar a página. É só uma conveniência: o `localStorage` pode
// estar bloqueado ou cheio, e nesse caso a ficha simplesmente não é guardada.
const STORAGE_KEY = "tormenta20:character-draft:v1";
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

function notify() {
  listeners.forEach((listener) => listener());
}

function useLocalDraft() {
  // No servidor (e na hidratação) não há rascunho: evita diferença de HTML.
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);

  const stored = useMemo(() => {
    if (!raw) {
      return null;
    }

    const result = parseCharacterFile(raw);
    return result.ok ? result.snapshot : null;
  }, [raw]);

  const save = useCallback((json) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, json);
      notify();
    } catch {
      // Sem espaço ou bloqueado: segue sem rascunho.
    }
  }, []);

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nada a limpar.
    }
    notify();
  }, []);

  return { stored, save, clear };
}

export default useLocalDraft;

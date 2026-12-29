import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
// Usado quando o navegador não deixa gravar no `localStorage` (bloqueado ou
// cheio): o valor vale até recarregar a página.
const memoryValues = new Map<string, string | null>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readValue(key: string) {
  if (memoryValues.has(key)) {
    return memoryValues.get(key)!;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Texto lembrado neste navegador, igual em todas as abas e componentes. Gravar
// `null` apaga.
function useStoredValue(key: string) {
  // No servidor (e na hidratação) não há valor: evita diferença de HTML.
  const value = useSyncExternalStore(
    subscribe,
    () => readValue(key),
    () => null,
  );

  const store = useCallback(
    (newValue: string | null) => {
      try {
        if (newValue === null) {
          window.localStorage.removeItem(key);
        } else {
          window.localStorage.setItem(key, newValue);
        }
        memoryValues.delete(key);
      } catch {
        memoryValues.set(key, newValue);
      }
      listeners.forEach((listener) => listener());
    },
    [key],
  );

  return [value, store] as const;
}

export default useStoredValue;

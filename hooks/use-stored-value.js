import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set();
// Usado quando o navegador não deixa gravar no `localStorage` (bloqueado ou
// cheio): o valor vale até recarregar a página.
const memoryValues = new Map();

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readValue(key) {
  if (memoryValues.has(key)) {
    return memoryValues.get(key);
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Texto lembrado neste navegador, igual em todas as abas e componentes. Gravar
// `null` apaga.
function useStoredValue(key) {
  // No servidor (e na hidratação) não há valor: evita diferença de HTML.
  const value = useSyncExternalStore(
    subscribe,
    () => readValue(key),
    () => null,
  );

  const store = useCallback(
    (newValue) => {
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

  return [value, store];
}

export default useStoredValue;

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "pocket-collection-locked";
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "false";
  } catch {
    return memoryValue;
  }
}

// Usado quando o navegador não permite acessar o armazenamento.
let memoryValue = true;

function getServerSnapshot() {
  return true;
}

// Trava que impede marcar cartas sem querer. Começa bloqueada e a escolha é
// lembrada neste navegador.
function useCollectionLock() {
  const isLocked = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setIsLocked = useCallback((value) => {
    memoryValue = value;

    try {
      window.localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // Sem armazenamento: o valor fica apenas em memória.
    }

    listeners.forEach((listener) => listener());
  }, []);

  return [isLocked, setIsLocked];
}

export default useCollectionLock;

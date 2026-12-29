import { useCallback, useEffect, useRef, useState } from "react";

import {
  fetchSetCards,
  fetchSets,
  updateCardCollected,
} from "@/features/pokemon-pocket/lib/api.js";

// Carrega as coleções e, uma de cada vez, as cartas das coleções pedidas
// com `requestSets`.
function usePocketCollection() {
  const [sets, setSets] = useState(null);
  const [cardsBySet, setCardsBySet] = useState({});
  const [setStatus, setSetStatus] = useState({}); // loading | done | error
  const [error, setError] = useState(null);
  const requestedRef = useRef(new Set());
  const queueRef = useRef(Promise.resolve());

  useEffect(() => {
    let isActive = true;

    fetchSets()
      .then((loadedSets) => isActive && setSets(loadedSets))
      .catch((requestError) => isActive && setError(requestError));

    return () => {
      isActive = false;
    };
  }, []);

  const loadSet = useCallback(async (setId) => {
    setSetStatus((current) => ({ ...current, [setId]: "loading" }));

    try {
      const result = await fetchSetCards(setId);

      setCardsBySet((current) => ({ ...current, [setId]: result.cards }));
      setSets((current) =>
        current?.map((set) =>
          set.id === setId
            ? {
                ...set,
                ...result.set,
                collected_count: result.cards.filter((card) => card.collected)
                  .length,
              }
            : set,
        ),
      );

      setSetStatus((current) => ({ ...current, [setId]: "done" }));
    } catch (requestError) {
      requestedRef.current.delete(setId);
      setSetStatus((current) => ({ ...current, [setId]: "error" }));
      setError(requestError);
    }
  }, []);

  // Enfileira as coleções pedidas para não sobrecarregar a origem dos dados.
  const requestSets = useCallback(
    (setIds) => {
      for (const setId of setIds) {
        if (requestedRef.current.has(setId)) {
          continue;
        }

        requestedRef.current.add(setId);
        queueRef.current = queueRef.current.then(() => loadSet(setId));
      }
    },
    [loadSet],
  );

  const toggleCollected = useCallback(async (card) => {
    const collected = !card.collected;
    const apply = (value) => {
      setCardsBySet((current) => ({
        ...current,
        [card.set_id]: current[card.set_id].map((item) =>
          item.id === card.id ? { ...item, collected: value } : item,
        ),
      }));
      setSets((current) =>
        current?.map((set) =>
          set.id === card.set_id
            ? {
                ...set,
                collected_count: Math.max(
                  0,
                  set.collected_count + (value ? 1 : -1),
                ),
              }
            : set,
        ),
      );
    };

    apply(collected);

    try {
      await updateCardCollected(card.id, collected);
    } catch (requestError) {
      apply(!collected);
      setError(requestError);
    }
  }, []);

  return {
    sets,
    cardsBySet,
    setStatus,
    error,
    clearError: () => setError(null),
    requestSets,
    toggleCollected,
  };
}

export default usePocketCollection;

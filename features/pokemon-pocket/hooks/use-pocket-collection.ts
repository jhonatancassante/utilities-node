import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  fetchSetCards,
  fetchSets,
  updateCardCollected,
} from "@/features/pokemon-pocket/lib/api.ts";
import type {
  APIError,
  PocketCardItem,
  PocketSetItem,
} from "@/lib/client/api.ts";

export type CardsBySet = Record<string, PocketCardItem[]>;
export type SetStatus = "loading" | "done" | "error";

// Carrega as coleções e, uma de cada vez, as cartas das coleções pedidas
// com `requestSets`.
function usePocketCollection() {
  const [sets, setSets] = useState<PocketSetItem[] | null | undefined>(null);
  const [cardsBySet, setCardsBySet] = useState<CardsBySet>({});
  const [setStatus, setSetStatus] = useState<Record<string, SetStatus>>({});
  const [error, setError] = useState<APIError | null>(null);
  const requestedRef = useRef(new Set<string>());
  const queueRef = useRef(Promise.resolve());
  const savingRef = useRef(new Set<string>());

  useEffect(() => {
    let isActive = true;

    fetchSets()
      .then((loadedSets) => isActive && setSets(loadedSets))
      .catch((requestError: APIError) => isActive && setError(requestError));

    return () => {
      isActive = false;
    };
  }, []);

  const loadSet = useCallback(async (setId: string) => {
    setSetStatus((current) => ({ ...current, [setId]: "loading" }));

    try {
      const result = await fetchSetCards(setId);

      // São centenas de cartas por coleção: assim, montá-las não trava a tela.
      startTransition(() => {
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
      });
    } catch (requestError) {
      requestedRef.current.delete(setId);
      setSetStatus((current) => ({ ...current, [setId]: "error" }));
      setError(requestError as APIError);
    }
  }, []);

  // Enfileira as coleções pedidas para não sobrecarregar a origem dos dados.
  const requestSets = useCallback(
    (setIds: string[]) => {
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

  const toggleCollected = useCallback(async (card: PocketCardItem) => {
    // Um pedido por vez em cada carta: dois juntos podem chegar fora de ordem.
    if (savingRef.current.has(card.id)) {
      return;
    }

    const collected = !card.collected;
    const apply = (value: boolean) => {
      setCardsBySet((current) => ({
        ...current,
        [card.set_id]: current[card.set_id]!.map((item) =>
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

    savingRef.current.add(card.id);
    apply(collected);

    try {
      await updateCardCollected(card.id, collected);
    } catch (requestError) {
      apply(!collected);
      setError(requestError as APIError);
    } finally {
      savingRef.current.delete(card.id);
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

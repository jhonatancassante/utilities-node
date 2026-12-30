"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import StatusMessage from "@/components/StatusMessage";
import PocketFilters, {
  type PocketFilterValues,
} from "@/features/pokemon-pocket/components/PocketFilters";
import PocketStats from "@/features/pokemon-pocket/components/PocketStats";
import PocketSetSection from "@/features/pokemon-pocket/components/PocketSetSection";
import useCollectionLock from "@/features/pokemon-pocket/hooks/use-collection-lock.ts";
import usePocketCollection from "@/features/pokemon-pocket/hooks/use-pocket-collection.ts";
import {
  COLLECTED_FILTERS,
  filterCards,
  getRarities,
  sortSets,
} from "@/features/pokemon-pocket/lib/filters.ts";
import { feedbackFromError } from "@/lib/client/feedback.ts";
import styles from "./index.module.css";

const INITIAL_FILTERS: PocketFilterValues = Object.freeze({
  query: "",
  setId: "",
  rarity: "",
  collected: COLLECTED_FILTERS.ALL,
});

function PocketCollection({ canUpdate }: { canUpdate: boolean }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);
  // Bloqueado por padrão para evitar toques acidentais nas cartas.
  const [isLocked, setIsLocked] = useCollectionLock();
  const {
    sets,
    cardsBySet,
    setStatus,
    error,
    clearError,
    requestSets,
    toggleCollected,
  } = usePocketCollection();

  const orderedSets = useMemo(() => (sets ? sortSets(sets) : []), [sets]);
  const visibleSets = useMemo(
    () =>
      filters.setId
        ? orderedSets.filter((set) => set.id === filters.setId)
        : orderedSets,
    [orderedSets, filters.setId],
  );

  useEffect(() => {
    requestSets(visibleSets.map((set) => set.id));
  }, [visibleSets, requestSets]);

  const rarities = useMemo(
    () => getRarities(visibleSets.flatMap((set) => cardsBySet[set.id] || [])),
    [visibleSets, cardsBySet],
  );

  const filteredCardsBySet = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(cardsBySet).map(([setId, cards]) => [
          setId,
          filterCards(cards, filters),
        ]),
      ),
    [cardsBySet, filters],
  );

  function handleChange(changes: Partial<PocketFilterValues>) {
    setFilters((current) => ({ ...current, ...changes }));
  }

  // Mostra só as cartas que faltam da coleção escolhida.
  const handleShowMissing = useCallback((setId: string) => {
    setFilters((current) => ({
      ...current,
      setId,
      collected: COLLECTED_FILTERS.MISSING,
    }));
    window.scrollTo({ top: 0 });
  }, []);

  const handleToggleCollapsed = useCallback((setId: string) => {
    setCollapsedIds((current) =>
      current.includes(setId)
        ? current.filter((id) => id !== setId)
        : [...current, setId],
    );
  }, []);

  function handleToggleLock() {
    setIsLocked(!isLocked);
  }

  const feedback = error ? feedbackFromError(error) : null;
  const areAllCollapsed = visibleSets.every((set) =>
    collapsedIds.includes(set.id),
  );
  const marksLocked = isLocked || !canUpdate;

  return (
    <main id="content" tabIndex={-1} className={styles.main}>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>Pokémon TCG Pocket</span>
        <h1>Minha coleção</h1>
        <p>
          Acompanhe as cartas que você já tem e as que ainda faltam em cada
          coleção. Toque em uma carta para marcá-la como obtida.
        </p>
      </section>

      {feedback && (
        <div className={styles.feedback}>
          <StatusMessage
            type="inline-error"
            name={feedback.name}
            action={feedback.action}
          >
            {feedback.message}
          </StatusMessage>
          <button type="button" className={styles.dismiss} onClick={clearError}>
            Fechar aviso
          </button>
        </div>
      )}

      {!sets && !error && (
        <p className={styles.loading} role="status">
          Carregando coleções...
        </p>
      )}

      {sets && (
        <>
          <PocketFilters
            sets={orderedSets}
            filters={filters}
            rarities={rarities}
            isLocked={marksLocked}
            canUnlock={canUpdate}
            onChange={handleChange}
            onToggleLock={handleToggleLock}
          />

          <PocketStats sets={visibleSets} cardsBySet={cardsBySet} />

          {visibleSets.length > 1 && (
            <div className={styles.collapseAll}>
              <Button
                variant="outline"
                onClick={() =>
                  setCollapsedIds(
                    areAllCollapsed ? [] : visibleSets.map((set) => set.id),
                  )
                }
              >
                {areAllCollapsed ? <ChevronDown /> : <ChevronUp />}
                {areAllCollapsed ? "Expandir todas" : "Recolher todas"}
              </Button>
            </div>
          )}

          {visibleSets.map((set) => {
            const cards = cardsBySet[set.id];

            return (
              <PocketSetSection
                key={set.id}
                set={set}
                cards={filteredCardsBySet[set.id]}
                allCards={cards}
                totalCards={cards?.length ?? 0}
                status={setStatus[set.id]}
                isLocked={marksLocked}
                isCollapsed={collapsedIds.includes(set.id)}
                onToggleCollapsed={handleToggleCollapsed}
                onToggle={toggleCollected}
                onShowMissing={handleShowMissing}
              />
            );
          })}
        </>
      )}

      <ScrollToTopButton />
    </main>
  );
}

export default PocketCollection;

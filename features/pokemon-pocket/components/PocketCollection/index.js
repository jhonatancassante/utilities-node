import { useEffect, useMemo, useState } from "react";

import ScrollToTopButton from "@/components/ScrollToTopButton";
import StatusMessage from "@/components/StatusMessage";
import PocketFilters from "@/features/pokemon-pocket/components/PocketFilters";
import PocketStats from "@/features/pokemon-pocket/components/PocketStats";
import PocketSetSection from "@/features/pokemon-pocket/components/PocketSetSection";
import useCollectionLock from "@/features/pokemon-pocket/hooks/use-collection-lock.js";
import usePocketCollection from "@/features/pokemon-pocket/hooks/use-pocket-collection.js";
import {
  COLLECTED_FILTERS,
  filterCards,
  getRarities,
  sortSets,
} from "@/features/pokemon-pocket/lib/filters.js";
import { feedbackFromError } from "@/lib/client/feedback.js";
import styles from "./index.module.css";

const INITIAL_FILTERS = Object.freeze({
  query: "",
  setId: "",
  rarity: "",
  collected: COLLECTED_FILTERS.ALL,
});

function PocketCollection({ canUpdate }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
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

  function handleChange(changes) {
    setFilters((current) => ({ ...current, ...changes }));
  }

  // Mostra só as cartas que faltam da coleção escolhida.
  function handleShowMissing(setId) {
    setFilters((current) => ({
      ...current,
      setId,
      collected: COLLECTED_FILTERS.MISSING,
    }));
    window.scrollTo({ top: 0 });
  }

  function handleToggleLock() {
    setIsLocked(!isLocked);
  }

  const feedback = error ? feedbackFromError(error) : null;
  const marksLocked = isLocked || !canUpdate;

  return (
    <main id="conteudo" tabIndex={-1} className={styles.main}>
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

          {visibleSets.map((set) => {
            const cards = cardsBySet[set.id];

            return (
              <PocketSetSection
                key={set.id}
                set={set}
                cards={cards ? filterCards(cards, filters) : undefined}
                allCards={cards}
                totalCards={cards?.length ?? 0}
                status={setStatus[set.id]}
                isLocked={marksLocked}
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

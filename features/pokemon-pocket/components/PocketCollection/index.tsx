"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronsDownUp, ChevronsUpDown, WalletCards } from "lucide-react";

import Container from "@/components/Container";
import ErrorAlert from "@/components/ErrorAlert";
import ImageDialog, { type EnlargedImage } from "@/components/ImageDialog";
import PageHeader from "@/components/PageHeader";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PocketFilters, {
  type PocketFilterValues,
} from "@/features/pokemon-pocket/components/PocketFilters";
import PocketStats from "@/features/pokemon-pocket/components/PocketStats";
import PocketSetSection from "@/features/pokemon-pocket/components/PocketSetSection";
import usePocketCollection from "@/features/pokemon-pocket/hooks/use-pocket-collection.ts";
import {
  COLLECTED_FILTERS,
  filterCards,
  formatCardCode,
  getCardImageUrl,
  getRarities,
  sortSets,
} from "@/features/pokemon-pocket/lib/filters.ts";
import { showErrorDialog } from "@/lib/client/feedback.ts";
import type { PocketCardItem } from "@/lib/client/api.ts";

const INITIAL_FILTERS: PocketFilterValues = Object.freeze({
  query: "",
  setId: "",
  rarity: "",
  collected: COLLECTED_FILTERS.ALL,
});

function PocketCollection({ canUpdate }: { canUpdate: boolean }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);
  // Sempre abre bloqueada, para ninguém marcar cartas sem querer.
  const [isLocked, setIsLocked] = useState(true);
  const [enlargedCard, setEnlargedCard] = useState<EnlargedImage | null>(null);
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

  const handleEnlarge = useCallback((card: PocketCardItem) => {
    setEnlargedCard({
      src: getCardImageUrl(card)!,
      title: card.name,
      description: [formatCardCode(card), card.rarity]
        .filter(Boolean)
        .join(" · "),
      width: 245,
      height: 337,
    });
  }, []);

  // A coleção que o filtro esconde continua como estava.
  function handleOpenChange(openIds: string[]) {
    const visibleIds = visibleSets.map((set) => set.id);

    setCollapsedIds((current) => [
      ...current.filter((id) => !visibleIds.includes(id)),
      ...visibleIds.filter((id) => !openIds.includes(id)),
    ]);
  }

  // O erro da API abre em diálogo, porque a carta marcada pode estar longe do topo. O
  // resto fica na página, como o da lista de coleções que não carregou.
  useEffect(() => {
    if (error?.statusCode) {
      return showErrorDialog(error);
    }
  }, [error]);

  const areAllCollapsed = visibleSets.every((set) =>
    collapsedIds.includes(set.id),
  );
  const marksLocked = isLocked || !canUpdate;

  return (
    <Container wide>
      <div className="w-full self-start py-4">
        <PageHeader
          icon={WalletCards}
          tag="Pokémon TCG Pocket"
          title="Minha coleção"
          intro={`Acompanhe as cartas que você já tem e as que ainda faltam em cada coleção. Toque em uma carta para vê-la maior${canUpdate ? " ou libere a marcação para dizer quais você já tem" : ""}.`}
        />

        {error && (!error.statusCode || !sets) && (
          <div className="mb-6 grid gap-2">
            <ErrorAlert action={error.action}>{error.message}</ErrorAlert>
            <Button
              variant="outline"
              size="sm"
              className="justify-self-end"
              onClick={clearError}
            >
              Fechar aviso
            </Button>
          </div>
        )}

        {!sets && !error && (
          <div className="grid gap-7" role="status">
            <span className="sr-only">Carregando coleções...</span>
            <Skeleton className="h-25 rounded-xl" />
            <Skeleton className="h-60 rounded-xl" />
            <Skeleton className="h-60 rounded-xl" />
          </div>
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
              onToggleLock={() => setIsLocked(!isLocked)}
            />

            <PocketStats sets={visibleSets} cardsBySet={cardsBySet} />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl max-sm:text-xl">Coleções</h2>
              {visibleSets.length > 1 && (
                <Button
                  variant="outline"
                  onClick={() =>
                    handleOpenChange(
                      areAllCollapsed ? visibleSets.map((set) => set.id) : [],
                    )
                  }
                >
                  {areAllCollapsed ? <ChevronsUpDown /> : <ChevronsDownUp />}
                  {areAllCollapsed ? "Expandir todas" : "Recolher todas"}
                </Button>
              )}
            </div>

            <Accordion
              multiple
              value={visibleSets
                .map((set) => set.id)
                .filter((id) => !collapsedIds.includes(id))}
              onValueChange={handleOpenChange}
            >
              {visibleSets.map((set) => (
                <PocketSetSection
                  key={set.id}
                  set={set}
                  cards={filteredCardsBySet[set.id]}
                  allCards={cardsBySet[set.id]}
                  status={setStatus[set.id]}
                  isLocked={marksLocked}
                  onSelect={marksLocked ? handleEnlarge : toggleCollected}
                  onShowMissing={handleShowMissing}
                />
              ))}
            </Accordion>
          </>
        )}

        <ImageDialog
          image={enlargedCard}
          onClose={() => setEnlargedCard(null)}
        />
        <ScrollToTopButton />
      </div>
    </Container>
  );
}

export default PocketCollection;

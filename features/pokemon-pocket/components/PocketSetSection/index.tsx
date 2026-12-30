"use client";

import { memo, useMemo } from "react";
import { ChevronDown } from "lucide-react";

import PocketCard from "@/features/pokemon-pocket/components/PocketCard";
import PocketProgress from "@/features/pokemon-pocket/components/PocketProgress";
import { getPackStats } from "@/features/pokemon-pocket/lib/stats.ts";
import type { SetStatus } from "@/features/pokemon-pocket/hooks/use-pocket-collection.ts";
import type { PocketCardItem, PocketSetItem } from "@/lib/client/api.ts";
import styles from "./index.module.css";

function PocketSetSection({
  set,
  cards,
  allCards,
  totalCards,
  status,
  isLocked,
  isCollapsed,
  onToggleCollapsed,
  onToggle,
  onShowMissing,
}: {
  set: PocketSetItem;
  cards?: PocketCardItem[];
  allCards?: PocketCardItem[];
  totalCards: number;
  status?: SetStatus;
  isLocked: boolean;
  isCollapsed: boolean;
  onToggleCollapsed: (setId: string) => void;
  onToggle: (card: PocketCardItem) => void;
  onShowMissing: (setId: string) => void;
}) {
  const contentId = `set-content-${set.id}`;
  const packStats = useMemo(
    () => (allCards ? getPackStats(allCards, set) : []),
    [allCards, set],
  );
  const missingCount = Math.max(set.card_total - set.collected_count, 0);
  const isLoading = status === "loading" || (status === undefined && !cards);
  const progress = set.card_total
    ? Math.round((set.collected_count / set.card_total) * 100)
    : 0;

  return (
    <section
      className={`${styles.section} ${isCollapsed ? styles.collapsed : ""}`}
      aria-labelledby={`set-${set.id}`}
    >
      <header
        className={styles.header}
        onClick={() => onToggleCollapsed(set.id)}
      >
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={!isCollapsed}
          aria-controls={contentId}
          aria-label={`${isCollapsed ? "Expandir" : "Recolher"} a coleção ${set.name}`}
          title={isCollapsed ? "Expandir coleção" : "Recolher coleção"}
        >
          <ChevronDown />
        </button>
        <div className={styles.heading}>
          <span className={styles.code}>{set.id}</span>
          <h2 id={`set-${set.id}`}>{set.name}</h2>
          {set.boosters?.length > 0 && (
            <p className={styles.boosters}>
              Pacotes: {set.boosters.map((booster) => booster.name).join(", ")}
            </p>
          )}
        </div>
        <div className={styles.progress}>
          <strong>
            {set.collected_count}/{set.card_total}
          </strong>
          <span>cartas obtidas</span>
          <div
            className={styles.bar}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label={`Progresso da coleção ${set.id}`}
          >
            <span style={{ width: `${progress}%` }}></span>
          </div>
        </div>
      </header>

      <div id={contentId} hidden={isCollapsed}>
        {allCards && allCards.length > 0 && (
          <div className={styles.summary}>
            {packStats.length > 0 && (
              <div className={styles.packs}>
                {packStats.map((pack) => (
                  <PocketProgress
                    key={pack.label}
                    label={pack.label}
                    collected={pack.collected}
                    total={pack.total}
                  />
                ))}
              </div>
            )}
            {missingCount > 0 ? (
              <button
                type="button"
                className={styles.missing}
                onClick={() => onShowMissing(set.id)}
              >
                Ver as {missingCount} que faltam
              </button>
            ) : (
              <p className={styles.complete}>Coleção completa!</p>
            )}
          </div>
        )}
        {isLoading && (
          <p className={styles.status} role="status">
            <span className={styles.loader}></span>
            Carregando cartas...
          </p>
        )}

        {cards && cards.length > 0 && (
          <ul className={styles.grid}>
            {cards.map((card) => (
              <PocketCard
                key={card.id}
                card={card}
                set={set}
                isLocked={isLocked}
                onToggle={onToggle}
              />
            ))}
          </ul>
        )}

        {cards && cards.length === 0 && !isLoading && (
          <p className={styles.empty}>
            {totalCards > 0
              ? "Nenhuma carta desta coleção corresponde aos filtros."
              : "Esta coleção ainda não tem cartas cadastradas."}
          </p>
        )}
      </div>
    </section>
  );
}

// Sem o `memo`, recolher uma coleção redesenharia as cartas de todas as outras.
export default memo(PocketSetSection);

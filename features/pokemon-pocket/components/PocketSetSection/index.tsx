"use client";

import { memo, useMemo } from "react";
import { CircleCheck } from "lucide-react";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PocketCard from "@/features/pokemon-pocket/components/PocketCard";
import type { PocketFilterValues } from "@/features/pokemon-pocket/components/PocketFilters";
import PocketProgress from "@/features/pokemon-pocket/components/PocketProgress";
import PocketSetProgress from "@/features/pokemon-pocket/components/PocketSetProgress";
import type { SetStatus } from "@/features/pokemon-pocket/hooks/use-pocket-collection.ts";
import {
  filterCards,
  formatSetCode,
} from "@/features/pokemon-pocket/lib/filters.ts";
import {
  getPackStats,
  getSetProgress,
} from "@/features/pokemon-pocket/lib/stats.ts";
import type { PocketCardItem, PocketSetItem } from "@/lib/client/api.ts";

const GRID_CLASS =
  "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-5.5 max-sm:grid-cols-[repeat(auto-fill,minmax(130px,1fr))]";

function PocketSetSection({
  set,
  allCards,
  filters,
  status,
  isLocked,
  onSelect,
  onShowMissing,
}: {
  set: PocketSetItem;
  allCards?: PocketCardItem[];
  filters: PocketFilterValues;
  status?: SetStatus;
  isLocked: boolean;
  onSelect: (card: PocketCardItem) => void;
  onShowMissing: (setId: string) => void;
}) {
  // Aqui, e não na página: cada coleção que chega refaria a lista de todas as outras.
  const cards = useMemo(
    () => allCards && filterCards(allCards, filters),
    [allCards, filters],
  );
  const packStats = useMemo(
    () => (allCards ? getPackStats(allCards, set) : []),
    [allCards, set],
  );
  const progress = useMemo(
    () => (allCards ? getSetProgress(allCards) : null),
    [allCards],
  );
  const missingCount = Math.max(set.card_total - set.collected_count, 0);
  const hasFailed = !cards && status === "error";

  return (
    <AccordionItem value={set.id} className="py-2">
      <AccordionTrigger className="items-center gap-4 pb-3 hover:no-underline">
        <span className="flex min-w-0 flex-1 items-end justify-between gap-x-6 gap-y-2 max-sm:flex-col max-sm:items-start">
          <span className="grid min-w-0 gap-1">
            <span className="font-mono text-xs font-semibold text-primary">
              {formatSetCode(set)}
            </span>
            <span className="font-heading text-2xl leading-tight font-semibold wrap-anywhere max-sm:text-xl">
              {set.name}
            </span>
            {set.boosters?.length > 0 && (
              <span className="font-normal text-muted-foreground">
                Pacotes:{" "}
                {set.boosters.map((booster) => booster.name).join(", ")}
              </span>
            )}
          </span>
          {progress ? (
            <span className="flex shrink-0 flex-wrap items-center gap-2 tabular-nums">
              <span className="text-lg font-semibold">
                {progress.collected}/{progress.total} · {progress.percent}%
              </span>
              {progress.extras > 0 && (
                <Badge variant="secondary">
                  +{progress.extras}{" "}
                  {progress.extras === 1 ? "extra" : "extras"}
                </Badge>
              )}
            </span>
          ) : (
            !hasFailed && <Skeleton className="h-6 w-28" />
          )}
        </span>
      </AccordionTrigger>
      {!hasFailed && <PocketSetProgress progress={progress} />}

      {/* Fechada, a coleção só se esconde: montar as cartas de novo demora. */}
      <AccordionContent className="pt-5" keepMounted>
        {hasFailed && (
          <p className="text-md text-muted-foreground">
            Não foi possível carregar as cartas desta coleção.
          </p>
        )}
        {progress && progress.total > 0 && (
          <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            {packStats.length > 0 && (
              <div className="grid min-w-65 flex-1 grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-x-5 gap-y-3">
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
            <div className="flex flex-wrap items-center gap-3">
              {progress.isComplete && (
                <span className="flex items-center gap-1.5 font-semibold text-success">
                  <CircleCheck className="size-4" />
                  Coleção completa!
                </span>
              )}
              {missingCount > 0 && (
                <Button variant="outline" onClick={() => onShowMissing(set.id)}>
                  {missingCount === 1
                    ? "Ver a que falta"
                    : `Ver as ${missingCount} que faltam`}
                </Button>
              )}
            </div>
          </div>
        )}
        {!cards && !hasFailed && (
          <div role="status">
            <span className="sr-only">Carregando cartas...</span>
            <div className={GRID_CLASS}>
              {Array.from({ length: 12 }, (_, index) => (
                <Skeleton key={index} className="aspect-245/337 rounded-lg" />
              ))}
            </div>
          </div>
        )}

        {cards && cards.length > 0 && (
          <ul className={GRID_CLASS}>
            {cards.map((card) => (
              <PocketCard
                key={card.id}
                card={card}
                set={set}
                isLocked={isLocked}
                onSelect={onSelect}
              />
            ))}
          </ul>
        )}

        {cards?.length === 0 && (
          <p className="text-md text-muted-foreground">
            {allCards?.length
              ? "Nenhuma carta desta coleção corresponde aos filtros."
              : "Esta coleção ainda não tem cartas cadastradas."}
          </p>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

// Sem o `memo`, recolher uma coleção redesenharia as cartas de todas as outras.
export default memo(PocketSetSection);

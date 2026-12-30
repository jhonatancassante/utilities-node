import StatCard from "@/components/StatCard";
import { Card, CardContent } from "@/components/ui/card";
import PocketProgress from "@/features/pokemon-pocket/components/PocketProgress";
import {
  getRarityStats,
  getSummary,
} from "@/features/pokemon-pocket/lib/stats.ts";
import type { CardsBySet } from "@/features/pokemon-pocket/hooks/use-pocket-collection.ts";
import type { PocketSetItem } from "@/lib/client/api.ts";

function PocketStats({
  sets,
  cardsBySet,
}: {
  sets: PocketSetItem[];
  cardsBySet: CardsBySet;
}) {
  const loadedSets = sets.filter((set) => cardsBySet[set.id]);
  const cards = loadedSets.flatMap((set) => cardsBySet[set.id]!);
  const rarityStats = getRarityStats(cards);
  const isComplete = loadedSets.length === sets.length;
  const total = sets.reduce((sum, set) => sum + (set.card_total || 0), 0);
  const collected = sets.reduce((sum, set) => sum + set.collected_count, 0);
  const summary = getSummary(cards);

  return (
    <section className="mb-9" aria-labelledby="pocket-stats-title">
      <h2 id="pocket-stats-title" className="text-2xl max-sm:text-xl">
        Resumo
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {sets.length === 1 ? sets[0]!.name : `${sets.length} coleções`}, com as
        cartas extras
      </p>
      <div className="mb-3 grid grid-cols-3 gap-3 max-sm:gap-2 max-sm:*:[--card-spacing:--spacing(3)]">
        <StatCard label="Obtidas" value={collected} />
        <StatCard label="Faltam" value={total - collected} />
        <StatCard label="No total" value={total} />
      </div>

      <Card>
        <CardContent className="grid gap-6">
          <PocketProgress
            label="Progresso geral"
            collected={collected}
            total={total}
          />

          {rarityStats.length > 0 && (
            <div>
              <h3 className="mb-3 text-base">Por raridade</h3>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(180px,100%),1fr))] gap-x-5 gap-y-3">
                {rarityStats.map((entry) => (
                  <PocketProgress
                    key={entry.label}
                    label={entry.label}
                    collected={entry.collected}
                    total={entry.total}
                  />
                ))}
              </div>
            </div>
          )}

          {!isComplete && (
            <p className="text-sm text-muted-foreground" role="status">
              Carregando as cartas: {loadedSets.length} de {sets.length}{" "}
              coleções. A divisão por raridade considera só as coleções já
              carregadas
              {summary.total > 0 ? ` (${summary.total} cartas)` : ""}.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export default PocketStats;

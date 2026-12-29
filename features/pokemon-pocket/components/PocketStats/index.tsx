import PocketProgress from "@/features/pokemon-pocket/components/PocketProgress";
import {
  getRarityStats,
  getSummary,
} from "@/features/pokemon-pocket/lib/stats.ts";
import type { CardsBySet } from "@/features/pokemon-pocket/hooks/use-pocket-collection.ts";
import type { PocketSetItem } from "@/lib/client/api.ts";
import styles from "./index.module.css";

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
  const missing = total - collected;
  const summary = getSummary(cards);
  const scopeLabel =
    sets.length === 1 ? sets[0]!.name : `${sets.length} coleções`;

  return (
    <section className={styles.stats} aria-labelledby="pocket-stats-title">
      <header className={styles.header}>
        <div>
          <h2 id="pocket-stats-title">Resumo</h2>
          <p className={styles.scope}>{scopeLabel}</p>
        </div>
        <div className={styles.numbers}>
          <div>
            <strong>{collected}</strong>
            <span>obtidas</span>
          </div>
          <div>
            <strong>{missing}</strong>
            <span>faltam</span>
          </div>
          <div>
            <strong>{total}</strong>
            <span>no total</span>
          </div>
        </div>
      </header>

      <PocketProgress
        label="Progresso geral"
        collected={collected}
        total={total}
      />

      {rarityStats.length > 0 && (
        <>
          <h3 className={styles.subtitle}>Por raridade</h3>
          <div className={styles.grid}>
            {rarityStats.map((entry) => (
              <PocketProgress
                key={entry.label}
                label={entry.label}
                collected={entry.collected}
                total={entry.total}
              />
            ))}
          </div>
        </>
      )}

      {!isComplete && (
        <p className={styles.note} role="status">
          Carregando as cartas: {loadedSets.length} de {sets.length} coleções. A
          divisão por raridade considera só as coleções já carregadas
          {summary.total > 0 ? ` (${summary.total} cartas)` : ""}.
        </p>
      )}
    </section>
  );
}

export default PocketStats;

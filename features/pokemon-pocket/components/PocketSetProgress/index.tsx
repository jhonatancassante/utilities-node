import { Skeleton } from "@/components/ui/skeleton";
import { getSetProgress } from "@/features/pokemon-pocket/lib/stats.ts";

type Progress = ReturnType<typeof getSetProgress>;

const SEGMENTS: Record<string, { className: string; name: string }> = {
  Cartas: { className: "bg-rarity-1", name: "cartas" },
  "◊": { className: "bg-rarity-1", name: "de um a quatro losangos" },
  "☆": { className: "bg-rarity-2", name: "uma estrela" },
  "☆☆": { className: "bg-rarity-3", name: "duas estrelas" },
  "☆☆☆": { className: "bg-rarity-4", name: "três estrelas" },
  "✹": { className: "bg-rarity-5", name: "uma brilhante" },
  "✹✹": { className: "bg-rarity-6", name: "duas brilhantes" },
  "Crown Rare": { className: "bg-rarity-7", name: "coroa" },
  Outras: { className: "bg-muted-foreground", name: "outras raridades" },
};

// Barra da coleção, com uma parte por grupo de raridade. O espaço vazio no fim
// são as cartas que faltam para completar. Sem `progress`, mostra o esqueleto.
function PocketSetProgress({ progress }: { progress: Progress | null }) {
  if (!progress) {
    return (
      <div className="grid gap-2">
        <Skeleton className="h-2.5 rounded-full" />
        <Skeleton className="h-4 w-40" />
      </div>
    );
  }

  const parts = progress.total + progress.extras;

  return (
    <div className="grid gap-2">
      {/* A legenda diz o mesmo em texto. */}
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-accent"
        aria-hidden="true"
      >
        {progress.segments.map(({ rarity, count }) => (
          <span
            key={rarity}
            className={SEGMENTS[rarity]!.className}
            style={{ width: `${(count / parts) * 100}%` }}
          />
        ))}
      </div>
      <ul
        className="flex flex-wrap gap-x-4 gap-y-1 text-xs"
        aria-label="Cartas obtidas por raridade"
      >
        {progress.segments.map(({ rarity, count }) => (
          <li key={rarity} className="flex items-center gap-1.5">
            <span
              className={`size-2.5 rounded-sm ${SEGMENTS[rarity]!.className}`}
            />
            <span aria-hidden="true">{rarity}</span>
            <span className="sr-only">{SEGMENTS[rarity]!.name}:</span>
            <span className="text-muted-foreground tabular-nums">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PocketSetProgress;

import { Progress, ProgressLabel } from "@/components/ui/progress";

function PocketProgress({
  label,
  collected,
  total,
}: {
  label: string;
  collected: number;
  total: number;
}) {
  return (
    <Progress
      value={total > 0 ? Math.floor((collected / total) * 100) : 0}
      className="gap-1.5"
    >
      <ProgressLabel>{label}</ProgressLabel>
      <span className="ml-auto text-sm text-muted-foreground tabular-nums">
        {collected}/{total}
      </span>
    </Progress>
  );
}

export default PocketProgress;

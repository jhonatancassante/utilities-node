import { cn } from "cn";

import { Progress, ProgressLabel } from "@/components/ui/progress";

type LoadMeterProps = {
  carried: number;
  capacity: number;
  overloaded: boolean;
};

// Quanto o personagem carrega: amarela perto do limite e vermelha quando passa.
function LoadMeter({ carried, capacity, overloaded }: LoadMeterProps) {
  const percent =
    capacity > 0 ? Math.min(100, Math.round((carried / capacity) * 100)) : 100;
  const text = `${carried}/${capacity} espaços${overloaded ? " — sobrecarregado" : ""}`;

  return (
    <Progress
      value={percent}
      aria-valuetext={text}
      className={cn(
        "gap-2",
        percent >= 80 && "**:data-[slot=progress-indicator]:bg-warning",
        overloaded && "**:data-[slot=progress-indicator]:bg-destructive",
      )}
    >
      <ProgressLabel>Carga</ProgressLabel>
      <span
        className={cn(
          "ml-auto text-sm tabular-nums",
          overloaded ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {text}
      </span>
    </Progress>
  );
}

export default LoadMeter;

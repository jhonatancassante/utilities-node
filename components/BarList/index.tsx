// Lista de barras horizontais proporcionais ao maior valor.
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Progress, ProgressLabel } from "@/components/ui/progress";

function BarList({
  items,
  formatValue = (value) => value,
}: {
  items: { key: string; label: string; value: number; icon?: LucideIcon }[];
  formatValue?: (value: number) => ReactNode;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ol className="grid gap-4">
      {items.map((item) => (
        <li key={item.key}>
          <Progress value={item.value} max={max} className="gap-x-3 gap-y-2">
            <ProgressLabel className="flex min-w-0 flex-1 items-center gap-2">
              {item.icon && (
                <item.icon className="size-4 shrink-0 text-primary" />
              )}
              {item.label}
            </ProgressLabel>
            <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
              {formatValue(item.value)}
            </span>
          </Progress>
        </li>
      ))}
    </ol>
  );
}

export default BarList;

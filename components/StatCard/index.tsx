import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Um número (ou uma situação) em destaque, com o que ele significa.
function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon?: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <Card className="h-full gap-3 [--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold wrap-anywhere tabular-nums">
          {value}
        </CardTitle>
        {Icon && (
          <CardAction>
            <Icon className="size-4 text-primary" />
          </CardAction>
        )}
      </CardHeader>
      {hint && (
        <CardFooter className="border-0 bg-transparent text-xs text-muted-foreground">
          {hint}
        </CardFooter>
      )}
    </Card>
  );
}

export default StatCard;

import type { ReactNode } from "react";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export type PageHeaderProps = {
  icon?: LucideIcon;
  iconClassName?: string;
  tag?: string;
  title: ReactNode;
  intro?: ReactNode;
};

// Topo do cartão de uma página: ícone, etiqueta, título e apresentação.
function PageHeader({
  icon: Icon,
  iconClassName,
  tag,
  title,
  intro,
}: PageHeaderProps) {
  return (
    <header className="mb-7 flex flex-col items-center text-center wrap-anywhere">
      {Icon && (
        <div
          className={cn(
            "mb-5 grid size-16 place-items-center rounded-full bg-accent text-foreground",
            iconClassName,
          )}
        >
          <Icon className="size-7" />
        </div>
      )}
      {tag && (
        <Badge
          variant="secondary"
          className="mb-4 h-auto min-h-6 px-3 font-mono tracking-[1px] whitespace-normal text-accent-foreground max-xs:tracking-normal"
        >
          {tag}
        </Badge>
      )}
      <h1 className="text-4xl leading-tight max-sm:text-3xl">{title}</h1>
      {intro && (
        <p className="mt-3 max-w-165 text-md leading-relaxed text-muted-foreground">
          {intro}
        </p>
      )}
    </header>
  );
}

export default PageHeader;

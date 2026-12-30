import type { ComponentProps } from "react";
import { cn } from "cn";

import { Card, CardContent } from "@/components/ui/card";

// `overflow-anchor`: a marca de baixo não pode ser a âncora da rolagem. Um erro que surgisse
// em um campo empurraria a página, e o clique seguinte se perderia.
const CORNER_CLASS =
  "pointer-events-none [overflow-anchor:none] absolute size-4 border-primary/45 print:hidden";

// Cartão central de uma página, com as marcas de canto do site.
function PageCard({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <Card
      className={cn(
        "relative w-full max-w-155 overflow-visible shadow-md [--card-spacing:--spacing(10)] max-sm:[--card-spacing:--spacing(5)]",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          CORNER_CLASS,
          "top-3 left-3 rounded-tl-sm border-t-2 border-l-2",
        )}
        aria-hidden="true"
      />
      <span
        className={cn(
          CORNER_CLASS,
          "right-3 bottom-3 rounded-br-sm border-r-2 border-b-2",
        )}
        aria-hidden="true"
      />
      <CardContent className="gap-0">{children}</CardContent>
    </Card>
  );
}

export default PageCard;

import type { ReactNode } from "react";
import { ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

// Campos para o que a ficha não tem como saber (o mestre deu um bônus, por
// exemplo). Ficam fechados, porque o resto já vem calculado.
function ManualAdjustments({ children }: { children: ReactNode }) {
  return (
    <Collapsible>
      <CollapsibleTrigger
        render={
          <Button variant="ghost" className="group w-full justify-between" />
        }
      >
        Ajustar à mão
        <ChevronDownIcon className="transition-transform group-aria-expanded:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="grid gap-3 pt-2 sm:grid-cols-2">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

export default ManualAdjustments;

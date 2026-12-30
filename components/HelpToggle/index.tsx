"use client";

// Botão "Como funciona?" que mostra e oculta uma caixa informativa.
import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

function HelpToggle({
  label = "Como funciona?",
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <Collapsible className="mb-5 grid justify-items-center gap-3">
      <CollapsibleTrigger render={<Button variant="link" />}>
        <CircleHelp />
        {label}
      </CollapsibleTrigger>
      <CollapsibleContent className="w-full">
        <Alert role="note" className="border-primary/40 bg-secondary">
          <AlertDescription className="text-foreground">
            {children}
          </AlertDescription>
        </Alert>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default HelpToggle;

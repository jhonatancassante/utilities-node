"use client";

import { useState } from "react";
import { DicesIcon, HammerIcon, PawPrintIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CraftDialog from "@/features/character-sheet/components/CraftDialog";
import DivineChallengeDialog from "@/features/character-sheet/components/DivineChallengeDialog";
import WildShapeDialog from "@/features/character-sheet/components/WildShapeDialog";
import {
  getCraftableItems,
  type CraftSkill,
} from "@/features/character-sheet/lib/crafting.ts";
import {
  getWildShapeTiers,
  type TableContext,
} from "@/features/character-sheet/lib/table-tools.ts";
import type { ManaPool } from "@/features/character-sheet/lib/vitals.ts";

// Contas que se faz na mesa, cada uma na sua janela. Só aparece o que o
// personagem pode usar, e sem nada para mostrar o cartão some.
function TableTools({
  context,
  effects,
  mana,
  divineStatus,
  craftSkills,
}: {
  context: TableContext;
  effects: readonly string[];
  mana: ManaPool;
  divineStatus: number;
  craftSkills: readonly CraftSkill[];
}) {
  const [open, setOpen] = useState<"wild-shape" | "craft" | "divine" | null>(
    null,
  );
  const onClose = () => setOpen(null);
  const hasWildShape = getWildShapeTiers(context).length > 0;
  const craftItems = getCraftableItems(craftSkills, context.abilities);

  if (!hasWildShape && !craftItems.length && divineStatus <= 0) {
    return null;
  }

  return (
    <Card role="region" aria-label="Ferramentas de mesa">
      <CardHeader>
        <CardTitle>
          <h3 className="text-lg">Ferramentas de mesa</h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-row flex-wrap gap-2">
        {hasWildShape && (
          <Button variant="outline" onClick={() => setOpen("wild-shape")}>
            <PawPrintIcon />
            Forma Selvagem
          </Button>
        )}
        {craftItems.length > 0 && (
          <Button variant="outline" onClick={() => setOpen("craft")}>
            <HammerIcon />
            Fabricar item
          </Button>
        )}
        {divineStatus > 0 && (
          <Button variant="outline" onClick={() => setOpen("divine")}>
            <DicesIcon />
            Rolar desafio divino
          </Button>
        )}
      </CardContent>
      {open === "wild-shape" && (
        <WildShapeDialog
          context={context}
          effects={effects}
          mana={mana}
          onClose={onClose}
        />
      )}
      {open === "craft" && (
        <CraftDialog context={context} items={craftItems} onClose={onClose} />
      )}
      {open === "divine" && (
        <DivineChallengeDialog status={divineStatus} onClose={onClose} />
      )}
    </Card>
  );
}

export default TableTools;

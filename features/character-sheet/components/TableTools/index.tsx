"use client";

import { useState } from "react";
import {
  DicesIcon,
  HammerIcon,
  PawPrintIcon,
  TrendingUpIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CraftDialog, {
  type CraftSkill,
} from "@/features/character-sheet/components/CraftDialog";
import DivineChallengeDialog from "@/features/character-sheet/components/DivineChallengeDialog";
import ExperienceDialog from "@/features/character-sheet/components/ExperienceDialog";
import WildShapeDialog from "@/features/character-sheet/components/WildShapeDialog";
import {
  getWildShapeTiers,
  type TableContext,
} from "@/features/character-sheet/lib/table-tools.ts";
import type { ManaPool } from "@/features/character-sheet/lib/vitals.ts";

// Contas que se faz na mesa, cada uma na sua janela. Só aparece o que o
// personagem pode usar.
function TableTools({
  context,
  effects,
  mana,
  divineStatus,
  craftSkills,
  onLevelUp,
}: {
  context: TableContext;
  effects: readonly string[];
  mana: ManaPool;
  divineStatus: number;
  craftSkills: readonly CraftSkill[];
  onLevelUp?: () => void;
}) {
  const [open, setOpen] = useState<
    "wild-shape" | "craft" | "experience" | "divine" | null
  >(null);
  const onClose = () => setOpen(null);

  return (
    <Card role="region" aria-label="Ferramentas de mesa">
      <CardHeader>
        <CardTitle>
          <h3 className="text-lg">Ferramentas de mesa</h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-row flex-wrap gap-2">
        {getWildShapeTiers(context).length > 0 && (
          <Button variant="outline" onClick={() => setOpen("wild-shape")}>
            <PawPrintIcon />
            Forma Selvagem
          </Button>
        )}
        <Button variant="outline" onClick={() => setOpen("craft")}>
          <HammerIcon />
          Fabricar item
        </Button>
        <Button variant="outline" onClick={() => setOpen("experience")}>
          <TrendingUpIcon />
          Experiência
        </Button>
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
        <CraftDialog context={context} skills={craftSkills} onClose={onClose} />
      )}
      {open === "experience" && (
        <ExperienceDialog
          level={context.characterLevel}
          onLevelUp={onLevelUp}
          onClose={onClose}
        />
      )}
      {open === "divine" && (
        <DivineChallengeDialog status={divineStatus} onClose={onClose} />
      )}
    </Card>
  );
}

export default TableTools;

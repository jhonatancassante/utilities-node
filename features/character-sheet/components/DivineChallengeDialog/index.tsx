"use client";

import { useState } from "react";
import { DicesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import RollResult from "@/features/character-sheet/components/RollResult";
import { getDivineChallenge } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import { rollDie } from "@/features/character-sheet/lib/rules/dice.ts";

// Desafio divino do deus menor: 1d10 + status divino, no começo de cada tempo
// entre aventuras (Deuses de Arton).
function DivineChallengeDialog({
  status,
  onClose,
}: {
  status: number;
  onClose: () => void;
}) {
  const [die, setDie] = useState(() => rollDie(10));
  const challenge = getDivineChallenge(die, status)!;

  return (
    <GuideDialog
      title="Desafio divino"
      regionLabel="Desafio"
      onClose={onClose}
      footer={
        <Button onClick={() => setDie(rollDie(10))}>
          <DicesIcon />
          Rolar de novo
        </Button>
      }
    >
      <div role="status" className="flex flex-col gap-3">
        <RollResult
          label="Resultado (1d10 + status divino)"
          total={die + status}
          dice={[die]}
          parts={[{ label: "Status divino", value: status }]}
          note={challenge.name}
        />
        <p>{challenge.description}</p>
      </div>
      <p className="text-xs text-muted-foreground">
        Role no início de cada tempo entre aventuras.
      </p>
    </GuideDialog>
  );
}

export default DivineChallengeDialog;

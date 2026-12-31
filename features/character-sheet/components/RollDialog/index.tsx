"use client";

import { useState } from "react";
import { DicesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import ManualAdjustments from "@/features/character-sheet/components/ManualAdjustments";
import NumberField from "@/features/character-sheet/components/NumberField";
import RollResult from "@/features/character-sheet/components/RollResult";
import type { RollPart } from "@/features/character-sheet/lib/rules/attacks.ts";
import {
  rollDie,
  rollFormula,
} from "@/features/character-sheet/lib/rules/dice.ts";
import type { TestBoost } from "@/features/character-sheet/lib/table-tools.ts";

export type TestRoll = {
  title: string;
  parts: RollPart[];
  // Habilidades do personagem que podem entrar neste teste.
  boosts?: readonly TestBoost[];
};

const NATURAL_NOTES: Readonly<Record<number, string>> = {
  20: "20 natural: sucesso automático!",
  1: "1 natural: falha automática.",
};

// Teste de atributo ou de perícia: rola 1d20 ao abrir e soma o bônus. As
// chaves e o ajuste mudam o total na hora, sem rolar de novo.
function RollDialog({
  title,
  parts,
  boosts = [],
  onClose,
}: TestRoll & { onClose: () => void }) {
  const [die, setDie] = useState(() => rollDie(20));
  const [bonus, setBonus] = useState("");
  // Valor de cada habilidade ligada; as que rolam dados rolam ao ligar.
  const [used, setUsed] = useState<Record<string, number>>({});
  const rollBoost = ({ value, dice }: TestBoost) =>
    dice ? rollFormula(dice).total : value;
  const active = boosts.filter(({ id }) => id in used);
  const mana = active.reduce((total, boost) => total + boost.mana, 0);
  const allParts = [
    ...parts,
    ...active.map(({ id, label }) => ({ label, value: used[id]! })),
    { label: "Ajuste", value: Math.trunc(Number(bonus)) || 0 },
  ];

  return (
    <GuideDialog
      title={title}
      regionLabel="Rolagem"
      onClose={onClose}
      footer={
        <Button
          className="w-full sm:w-auto"
          onClick={() => {
            setDie(rollDie(20));
            setUsed(
              Object.fromEntries(
                active.map((boost) => [boost.id, rollBoost(boost)]),
              ),
            );
          }}
        >
          <DicesIcon />
          Rolar de novo
          {mana > 0 && ` (${mana} PM)`}
        </Button>
      }
    >
      <div role="status">
        <RollResult
          label="Resultado (1d20)"
          total={die + allParts.reduce((sum, { value }) => sum + value, 0)}
          dice={[die]}
          parts={allParts}
          note={NATURAL_NOTES[die]}
        />
      </div>
      {boosts.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {boosts.map((boost) => (
            <CheckboxField
              key={boost.id}
              checked={boost.id in used}
              description={[
                `+${boost.dice ?? boost.value}`,
                boost.mana > 0 && `${boost.mana} PM`,
              ]
                .filter(Boolean)
                .join(", ")}
              onChange={(checked) => {
                const others = Object.entries(used).filter(
                  ([id]) => id !== boost.id,
                );

                setUsed(
                  Object.fromEntries(
                    checked
                      ? [...others, [boost.id, rollBoost(boost)]]
                      : others,
                  ),
                );
              }}
            >
              {boost.label}
            </CheckboxField>
          ))}
        </div>
      )}
      <ManualAdjustments>
        <NumberField
          label="Bônus ou penalidade"
          value={bonus}
          placeholder="0"
          onChange={(event) => setBonus(event.target.value)}
        />
      </ManualAdjustments>
    </GuideDialog>
  );
}

export default RollDialog;

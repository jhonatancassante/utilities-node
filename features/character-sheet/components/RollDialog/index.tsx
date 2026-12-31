"use client";

import { useState } from "react";
import { DicesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import ManualAdjustments from "@/features/character-sheet/components/ManualAdjustments";
import MissingMana from "@/features/character-sheet/components/MissingMana";
import NumberField from "@/features/character-sheet/components/NumberField";
import RollResult from "@/features/character-sheet/components/RollResult";
import type { RollPart } from "@/features/character-sheet/lib/rules/attacks.ts";
import {
  rollDie,
  rollFormula,
} from "@/features/character-sheet/lib/rules/dice.ts";
import type { TestBoost } from "@/features/character-sheet/lib/table-tools.ts";
import type { ManaPool } from "@/features/character-sheet/lib/vitals.ts";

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
  mana: pool,
  onClose,
}: TestRoll & { mana: ManaPool; onClose: () => void }) {
  const [die, setDie] = useState(() => rollDie(20));
  const [bonus, setBonus] = useState("");
  // Valor de cada habilidade ligada; as que rolam dados rolam ao ligar.
  const [used, setUsed] = useState<Record<string, number>>({});
  // Habilidades já pagas nesta rolagem: religar não cobra de novo.
  const [paid, setPaid] = useState<string[]>([]);
  const rollBoost = ({ value, dice }: TestBoost) =>
    dice ? rollFormula(dice).total : value;
  const active = boosts.filter(({ id }) => id in used);
  const mana = active.reduce((total, boost) => total + boost.mana, 0);
  const affordable = mana <= pool.available;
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
        <div className="flex flex-col gap-3">
          {!affordable && (
            <MissingMana cost={mana} available={pool.available} />
          )}
          <Button
            className="w-full sm:w-auto sm:self-start"
            disabled={!affordable}
            onClick={() => {
              pool.spend(mana, title);
              setPaid(active.map(({ id }) => id));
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
        </div>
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
          {boosts.map((boost) => {
            const missing =
              boost.id in used || paid.includes(boost.id)
                ? 0
                : boost.mana - pool.available;

            return (
              <CheckboxField
                key={boost.id}
                checked={boost.id in used}
                disabled={missing > 0}
                description={[
                  `+${boost.dice ?? boost.value}`,
                  boost.mana > 0 && `${boost.mana} PM`,
                  missing > 0 && `faltam ${missing} PM`,
                ]
                  .filter(Boolean)
                  .join(", ")}
                onChange={(checked) => {
                  if (checked && !paid.includes(boost.id)) {
                    pool.spend(boost.mana, boost.label);
                    setPaid([...paid, boost.id]);
                  }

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
            );
          })}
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

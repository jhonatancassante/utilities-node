"use client";

import { useState } from "react";
import { DicesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AttackDialog from "@/features/character-sheet/components/AttackDialog";
import { signed } from "@/features/character-sheet/lib/labels.ts";
import { calculateAttack } from "@/features/character-sheet/lib/rules/attacks.ts";
import {
  buildAttacks,
  describeCritical,
  type TableContext,
} from "@/features/character-sheet/lib/table-tools.ts";

// As armas do inventário, o escudo, a arma natural da raça e o soco, já com as
// contas feitas. O dado abre a rolagem.
function AttacksCard({ context }: { context: TableContext }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [active, setActive] = useState<string[]>([]);
  const attacks = buildAttacks(context);
  const open = attacks.find(({ id }) => id === openId);

  return (
    <Card role="region" aria-label="Ataques">
      <CardHeader>
        <CardTitle>
          <h3 className="text-lg">Ataques</h3>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {attacks.map((attack) => {
            const result = calculateAttack({
              ...attack.input,
              mode: attack.modes[0]!,
            });

            return (
              <li key={attack.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="font-medium wrap-anywhere">{attack.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {result.damage
                      ? `${result.damage}${result.damageBonus ? signed(result.damageBonus) : ""} de dano, crítico ${describeCritical(result)}`
                      : "Não causa dano"}
                  </p>
                </div>
                <strong className="tabular-nums">
                  {signed(result.attack)}
                </strong>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Atacar com ${attack.name}`}
                  onClick={() => setOpenId(attack.id)}
                >
                  <DicesIcon />
                </Button>
              </li>
            );
          })}
        </ul>
      </CardContent>
      {open && (
        <AttackDialog
          attack={open}
          active={active}
          onActiveChange={setActive}
          onClose={() => setOpenId(null)}
        />
      )}
    </Card>
  );
}

export default AttacksCard;

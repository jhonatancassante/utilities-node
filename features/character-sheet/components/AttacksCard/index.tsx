"use client";

import { useState } from "react";
import { DicesIcon, RotateCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AttackDialog from "@/features/character-sheet/components/AttackDialog";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import { signed } from "@/features/character-sheet/lib/labels.ts";
import { calculateAttack } from "@/features/character-sheet/lib/rules/attacks.ts";
import {
  buildAttacks,
  describeAttackOption,
  describeCritical,
  type getLastingEffects,
  type TableContext,
} from "@/features/character-sheet/lib/table-tools.ts";
import type { ManaPool } from "@/features/character-sheet/lib/vitals.ts";

// As armas do inventário, o escudo, a arma natural da raça e o soco, já com as
// contas feitas. O dado abre a rolagem.
function AttacksCard({
  context,
  lasting,
  effects,
  mana,
  onEffectChange,
  onNewTurn,
}: {
  context: TableContext;
  // O que o personagem pode ligar.
  lasting: ReturnType<typeof getLastingEffects>;
  // O que está valendo na cena.
  effects: readonly string[];
  mana: ManaPool;
  onEffectChange: (
    effect: ReturnType<typeof getLastingEffects>[number],
    active: boolean,
  ) => void;
  // Só existe com um efeito que muda a cada turno.
  onNewTurn?: () => void;
}) {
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
      <CardContent className="gap-4">
        {lasting.length > 0 && (
          <section aria-label="Efeitos ativos" className="flex flex-col gap-2">
            <h4 className="font-semibold">Efeitos ativos</h4>
            <p className="text-sm text-muted-foreground">
              Os PM saem ao ligar, e os ataques, a Defesa e as perícias já
              contam o bônus. Efeito sustentado gasta mais 1 PM a cada novo
              turno.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {lasting.map((option) => {
                const checked = effects.includes(option.id);
                const missing = checked ? 0 : option.mana - mana.available;

                return (
                  <CheckboxField
                    key={option.id}
                    checked={checked}
                    disabled={missing > 0}
                    description={[
                      describeAttackOption(option),
                      missing > 0 && `faltam ${missing} PM`,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                    onChange={(next) => onEffectChange(option, next)}
                  >
                    {option.label}
                  </CheckboxField>
                );
              })}
            </div>
            {onNewTurn && (
              <Button
                variant="outline"
                className="self-start"
                onClick={onNewTurn}
              >
                <RotateCwIcon />
                Novo turno
              </Button>
            )}
          </section>
        )}
        <ul className="divide-y">
          {attacks.map((attack) => {
            const result = calculateAttack({
              ...attack.input,
              mode: attack.modes[0]!,
              active: effects,
            });

            return (
              <li key={attack.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="font-medium wrap-anywhere">{attack.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {result.damage
                      ? `${result.damage}${result.damageBonus ? signed(result.damageBonus) : ""}${result.extraDamage ? `+${result.extraDamage}` : ""} de dano, crítico ${describeCritical(result)}`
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
          effects={effects}
          mana={mana}
          active={active}
          onActiveChange={setActive}
          onClose={() => setOpenId(null)}
        />
      )}
    </Card>
  );
}

export default AttacksCard;

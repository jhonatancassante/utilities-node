"use client";

import { useState } from "react";
import {
  BedIcon,
  CircleHelp,
  TriangleAlertIcon,
  Undo2Icon,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import AdjustmentField from "@/features/character-sheet/components/AdjustmentField";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import RestDialog from "@/features/character-sheet/components/RestDialog";
import { signed } from "@/features/character-sheet/lib/labels.ts";
import type { RestContext } from "@/features/character-sheet/lib/rules/rest.ts";
import {
  adjust,
  changeHitPoints,
  changeMana,
  getAvailableMana,
  getDeathThreshold,
  getLifeStatus,
  toPoints,
  type Adjustment,
  type Vitals,
} from "@/features/character-sheet/lib/vitals.ts";

const describe = ({ amount, replaces }: Adjustment, unit: string) =>
  replaces ? `${unit} em ${amount}` : `${signed(amount)} ${unit}`;

// PV e PM da mesa: dano, cura, gasto, temporários, descanso e desfazer.
function VitalsCard({
  vitals,
  hitPoints,
  mana,
  healingOverflow,
  rest,
  undoLabel,
  onChange,
  onUndo,
}: {
  vitals: Vitals;
  // Totais do personagem.
  hitPoints: number;
  mana: number;
  healingOverflow: "always" | "sometimes" | null;
  rest: RestContext;
  // O que o próximo "Desfazer" desfaz; vazio sem nada a desfazer.
  undoLabel?: string;
  onChange: (label: string, vitals: Vitals) => void;
  onUndo: () => void;
}) {
  const [resting, setResting] = useState(false);
  const [overflowing, setOverflowing] = useState(healingOverflow === "always");
  const overflowLimit = 2 * rest.level;
  const status = getLifeStatus(vitals, hitPoints);
  const death = getDeathThreshold(hitPoints);

  return (
    <Card role="region" aria-label="Pontos de vida e de mana">
      <CardHeader>
        <CardTitle>
          <h3 className="text-lg">PV e PM</h3>
        </CardTitle>
        <CardAction>
          <Popover>
            <PopoverTrigger
              openOnHover
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground"
                  aria-label="Como funcionam os campos de PV e PM"
                />
              }
            >
              <CircleHelp />
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="gap-2"
              aria-label="Como funcionam os campos de PV e PM"
            >
              <p>
                Digite <strong>-5</strong> e tecle Enter: a ficha já desconta 5.
                Com <strong>+3</strong>, já soma 3. Sem sinal, o número é o
                valor novo: <strong>20</strong> deixa em 20. Vale para os quatro
                campos.
              </p>
              <p>
                O que você tira sai primeiro dos temporários. O que você soma
                não passa do total.
              </p>
              <p>
                Atacar, lançar magias e ligar habilidades desconta os PM
                sozinho.
              </p>
            </PopoverContent>
          </Popover>
        </CardAction>
      </CardHeader>
      <CardContent className="gap-4">
        {status !== "awake" && (
          <Alert variant="destructive" role="alert">
            <TriangleAlertIcon />
            <AlertTitle>
              {status === "dead" ? "Morto" : "Inconsciente e sangrando"}
            </AlertTitle>
            <AlertDescription>
              {status === "dead"
                ? `Os PV chegaram a ${death}, o limite deste personagem.`
                : `No início de cada turno, faça um teste de Constituição (CD 15). Se falhar, perde 1d6 PV. Morre com ${death} PV. Com 1 PV ou mais, volta a si.`}
            </AlertDescription>
          </Alert>
        )}
        <div className="grid grid-cols-2 items-start gap-3 lg:grid-cols-4">
          <AdjustmentField
            label="PV"
            onApply={(adjustment) =>
              onChange(
                describe(adjustment, "PV"),
                adjustment.replaces
                  ? {
                      ...vitals,
                      hitPointsLost: toPoints(hitPoints - adjustment.amount),
                    }
                  : changeHitPoints(
                      vitals,
                      adjustment.amount,
                      overflowing ? overflowLimit : 0,
                    ),
              )
            }
          />
          <AdjustmentField
            label="PV temporários"
            onApply={(adjustment) =>
              onChange(describe(adjustment, "PV temporários"), {
                ...vitals,
                temporaryHitPoints: toPoints(
                  adjust(vitals.temporaryHitPoints, adjustment),
                ),
              })
            }
          />
          <AdjustmentField
            label="PM"
            onApply={(adjustment) => {
              const { amount, replaces } = adjustment;
              const available = getAvailableMana(vitals, mana);

              if (-amount > available) {
                return `Você só tem ${available} PM.`;
              }

              return onChange(
                describe(adjustment, "PM"),
                replaces
                  ? { ...vitals, manaLost: toPoints(mana - amount) }
                  : changeMana(vitals, amount, mana),
              );
            }}
          />
          <AdjustmentField
            label="PM temporários"
            onApply={(adjustment) =>
              onChange(describe(adjustment, "PM temporários"), {
                ...vitals,
                temporaryMana: toPoints(
                  adjust(vitals.temporaryMana, adjustment),
                ),
              })
            }
          />
        </div>
        {healingOverflow && (
          <CheckboxField
            checked={overflowing}
            onChange={setOverflowing}
            description={
              healingOverflow === "always"
                ? "Transbordar Cura: vale quando a cura é sua."
                : "Conceito Morte: vale nas curas que ele dá."
            }
          >
            Cura que passa do total vira PV temporários (até {overflowLimit})
          </CheckboxField>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setResting(true)}>
            <BedIcon />
            Descansar
          </Button>
          <Button variant="outline" disabled={!undoLabel} onClick={onUndo}>
            <Undo2Icon />
            {undoLabel ? `Desfazer: ${undoLabel}` : "Desfazer"}
          </Button>
        </div>
      </CardContent>
      {resting && (
        <RestDialog
          vitals={vitals}
          totalMana={mana}
          context={rest}
          onRest={(next) => {
            onChange("descanso", next);
            setResting(false);
          }}
          onClose={() => setResting(false)}
        />
      )}
    </Card>
  );
}

export default VitalsCard;

"use client";

import { useId, useState, type FormEvent } from "react";
import {
  BedIcon,
  CheckIcon,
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import RestDialog from "@/features/character-sheet/components/RestDialog";
import { signed } from "@/features/character-sheet/lib/labels.ts";
import type { RestContext } from "@/features/character-sheet/lib/rules/rest.ts";
import {
  changeHitPoints,
  changeMana,
  getAvailableMana,
  getDeathThreshold,
  getLifeStatus,
  parseAdjustment,
  type Vitals,
} from "@/features/character-sheet/lib/vitals.ts";

// Campo que soma ou desconta: "-5" e Enter. `onApply` devolve o motivo quando não dá.
function AdjustmentField({
  label,
  onApply,
}: {
  label: string;
  onApply: (amount: number) => string | void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const amount = parseAdjustment(text);
    const problem =
      amount === null
        ? "Comece com + ou -. Ex.: -5 ou +3."
        : onApply(amount) || "";

    setError(problem);
    if (!problem) {
      setText("");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field data-invalid={Boolean(error)} className="gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id={id}
            value={text}
            placeholder="Ex.: -5 ou +3"
            autoComplete="off"
            // O teclado numérico do iPhone não tem o sinal de menos.
            inputMode="text"
            enterKeyHint="done"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => {
              setText(event.target.value);
              setError("");
            }}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              size="icon-sm"
              aria-label={`Aplicar em ${label}`}
            >
              <CheckIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldError id={`${id}-error`}>{error}</FieldError>
      </Field>
    </form>
  );
}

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
                Com <strong>+3</strong>, já soma 3. Vale para os quatro campos.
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
            onApply={(amount) =>
              onChange(
                `${signed(amount)} PV`,
                changeHitPoints(
                  vitals,
                  amount,
                  overflowing ? overflowLimit : 0,
                ),
              )
            }
          />
          <AdjustmentField
            label="PV temporários"
            onApply={(amount) =>
              onChange(`${signed(amount)} PV temporários`, {
                ...vitals,
                temporaryHitPoints: Math.max(
                  0,
                  vitals.temporaryHitPoints + amount,
                ),
              })
            }
          />
          <AdjustmentField
            label="PM"
            onApply={(amount) => {
              const available = getAvailableMana(vitals, mana);

              if (-amount > available) {
                return `Você só tem ${available} PM.`;
              }

              return onChange(
                `${signed(amount)} PM`,
                changeMana(vitals, amount, mana),
              );
            }}
          />
          <AdjustmentField
            label="PM temporários"
            onApply={(amount) =>
              onChange(`${signed(amount)} PM temporários`, {
                ...vitals,
                temporaryMana: Math.max(0, vitals.temporaryMana + amount),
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

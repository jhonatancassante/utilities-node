"use client";

import { useId, useState, type FormEvent } from "react";
import { CheckIcon } from "lucide-react";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  parseAdjustment,
  type Adjustment,
} from "@/features/character-sheet/lib/vitals.ts";

// "-5" e Enter desconta, "+3" soma e "20" troca o valor. `onApply` devolve o motivo
// quando não dá. Com `value`, o campo mostra o valor atual enquanto ninguém digita.
function AdjustmentField({
  label,
  value = "",
  onApply,
}: {
  label: string;
  value?: string;
  onApply: (adjustment: Adjustment) => string | void;
}) {
  const id = useId();
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = event.currentTarget.querySelector("input")!;

    // "900+200": digitou depois do valor mostrado, sem apagar.
    const change = text?.startsWith(value) ? text.slice(value.length) : "";
    const adjustment = parseAdjustment(
      /^[+\-−–]/.test(change) ? change : (text ?? value),
    );
    const problem = adjustment
      ? onApply(adjustment) || ""
      : "Digite um número. Ex.: -5, +3 ou 20.";

    setError(problem);
    if (!problem) {
      setText(null);
      // O valor novo aparece já selecionado, para o próximo ajuste.
      setTimeout(() => document.activeElement === input && input.select());
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field data-invalid={Boolean(error)} className="gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id={id}
            value={text ?? value}
            placeholder="-5, +3 ou 20"
            autoComplete="off"
            // O teclado numérico do iPhone não tem o sinal de menos.
            inputMode="text"
            enterKeyHint="done"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            // Tocar no valor mostrado já o seleciona, para digitar por cima.
            onClick={(event) =>
              (text === null || error) && event.currentTarget.select()
            }
            onBlur={() => setText(text || null)}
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

export default AdjustmentField;

"use client";

import { useEffect, useRef } from "react";
import { CheckIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";

export type Step = {
  id: string;
  label: string;
  done?: boolean;
  // Etapa já aberta em que falta alguma coisa.
  pending?: boolean;
  disabled?: boolean;
};

// Etapas numeradas de um passo a passo. Com `onSelect`, clicar abre a etapa liberada;
// sem ele, a lista só mostra onde a pessoa está. No celular, os botões rolam para o lado.
function Stepper({
  steps,
  currentId,
  label,
  onSelect,
}: {
  steps: Step[];
  currentId: string;
  // O que as etapas são, para o leitor de tela.
  label?: string;
  onSelect?: (id: string) => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);

  // Mantém a etapa atual à vista.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="step"]');

    if (list && current) {
      list.scrollLeft =
        current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
    }
  }, [currentId]);

  return (
    <ol
      ref={listRef}
      aria-label={label}
      className={cn(
        "relative no-scrollbar flex gap-1 overflow-x-auto p-1",
        // Sem botões, o teclado não rolaria a lista.
        !onSelect && "flex-wrap",
      )}
    >
      {steps.map((step, index) => {
        const current = step.id === currentId;
        const content = (
          <>
            <span
              className={cn(
                "grid size-5.5 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold tabular-nums",
                current && "bg-primary text-primary-foreground",
                step.done && "bg-success/15 text-success",
                step.pending && "bg-warning/15 text-warning",
              )}
            >
              {step.done ? (
                <CheckIcon className="size-3.5" />
              ) : step.pending ? (
                <TriangleAlertIcon className="size-3.5" />
              ) : (
                index + 1
              )}
            </span>
            {step.label}
          </>
        );

        return (
          <li key={step.id} className="shrink-0">
            {onSelect ? (
              <Button
                variant={current ? "secondary" : "ghost"}
                size="sm"
                className="rounded-full pr-3 pl-1.5"
                disabled={step.disabled}
                aria-current={current ? "step" : undefined}
                aria-label={`Etapa ${index + 1}: ${step.label}${step.done ? " (concluída)" : ""}${step.pending ? " (com pendência)" : ""}`}
                onClick={() => onSelect(step.id)}
              >
                {content}
              </Button>
            ) : (
              <span
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-full pr-3 pl-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground",
                  current && "bg-secondary text-foreground",
                )}
                aria-current={current ? "step" : undefined}
              >
                {content}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default Stepper;

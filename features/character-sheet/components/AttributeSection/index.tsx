import { Dices, MinusIcon, PlusIcon, RotateCcw } from "lucide-react";
import { cn } from "cn";

import HelpToggle from "@/components/HelpToggle";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { attributeValues } from "@/features/character-sheet/lib/creation-view.ts";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  ATTRIBUTE_POINT_BUY_COSTS,
  FREE_ATTRIBUTE_MAX,
  FREE_ATTRIBUTE_MIN,
} from "@/features/character-sheet/lib/rules/constants.ts";

import SheetSection, {
  SheetHelper,
} from "@/features/character-sheet/components/SheetSection";
import {
  getKhalmyrAvailableValues,
  getKhalmyrRemainingValues,
} from "@/features/character-sheet/lib/rules/attributes.ts";

const METHOD_TABS = [
  { id: "free", label: "Livre" },
  { id: "roll", label: "Dados" },
  { id: "point-buy", label: "Pontos" },
  { id: "khalmyr", label: "Khalmyr" },
];

const METHOD_DESCRIPTIONS: Record<string, string> = {
  "point-buy": "Distribua os 10 pontos da compra de atributos.",
  roll: "Distribua os modificadores obtidos nas rolagens.",
  khalmyr:
    "Distribua os valores fixos 3, 3, 2, 1, 0 e –1 entre os atributos, como preferir (Heróis de Arton, p. 281).",
  free: "Defina cada atributo com o valor que a mesa combinou.",
};

const freeValues = Array.from(
  { length: FREE_ATTRIBUTE_MAX - FREE_ATTRIBUTE_MIN + 1 },
  (_, index) => FREE_ATTRIBUTE_MIN + index,
);

const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);

// Valor grande com os botões de menos e mais, que pulam para o próximo valor da
// lista (os que o método ainda permite).
function AttributeStepper({
  name,
  value,
  values,
  hint,
  onChange,
}: {
  name: string;
  value: number;
  values: readonly number[];
  hint?: string;
  onChange: (value: number) => void;
}) {
  const lower = values.filter((candidate) => candidate < value);
  const higher = values.filter((candidate) => candidate > value);

  return (
    <div className="flex w-full items-center justify-between gap-1">
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={`Diminuir ${name}`}
        focusableWhenDisabled
        disabled={lower.length === 0}
        onClick={() => onChange(Math.max(...lower))}
      >
        <MinusIcon />
      </Button>
      <span className="text-center" aria-live="polite">
        <strong className="block text-3xl leading-none font-semibold tabular-nums">
          {signed(value)}
        </strong>
        {hint && (
          <small className="text-xs text-muted-foreground">{hint}</small>
        )}
      </span>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={`Aumentar ${name}`}
        focusableWhenDisabled
        disabled={higher.length === 0}
        onClick={() => onChange(Math.min(...higher))}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}

function AttributeSection({ character }: { character: CharacterCreation }) {
  const {
    draft,
    actions,
    validation,
    getFieldErrors,
    pointBuy,
    sortedRollResults,
  } = character;
  const { pointsSpent, remainingPoints } = pointBuy;
  const method = draft.attributeMethod || "point-buy";

  const khalmyrRemaining = getKhalmyrRemainingValues(draft.baseAttributes);

  function renderControl(attribute: (typeof ATTRIBUTE_IDS)[number]) {
    const name = ATTRIBUTE_LABELS[attribute];
    const value = draft.baseAttributes[attribute]!;

    if (method === "roll") {
      const assignments = draft.rolledAttributeAssignments || {};
      const assignedId = assignments[attribute] || "";

      return (
        <NativeSelect
          className="w-full"
          aria-label={name}
          value={assignedId}
          disabled={sortedRollResults.length === 0}
          onChange={(event) =>
            actions.assignRolledAttribute(attribute, event.target.value)
          }
        >
          <option value="">Selecione um resultado</option>
          {sortedRollResults.map((result) => (
            <option
              value={result.id}
              key={result.id}
              disabled={
                result.id !== assignedId &&
                Object.values(assignments).includes(result.id)
              }
            >
              {signed(result.modifier)} (rolagem {result.roll})
            </option>
          ))}
        </NativeSelect>
      );
    }

    if (method === "khalmyr") {
      return (
        <AttributeStepper
          name={name}
          value={value}
          values={getKhalmyrAvailableValues(draft.baseAttributes, attribute)}
          onChange={(next) => actions.assignKhalmyr(attribute, next)}
        />
      );
    }

    return (
      <AttributeStepper
        name={name}
        value={value}
        values={method === "free" ? freeValues : attributeValues}
        hint={
          method === "point-buy"
            ? `${ATTRIBUTE_POINT_BUY_COSTS[value]} pt`
            : undefined
        }
        onChange={(next) =>
          actions.setNested("baseAttributes", attribute, next)
        }
      />
    );
  }

  return (
    <SheetSection
      title="Atributos"
      error={getFieldErrors("attributes").join(" ")}
      errorId="attributes-error"
      description={METHOD_DESCRIPTIONS[method]}
    >
      <Tabs
        className="gap-4"
        value={method}
        onValueChange={(next: string) => actions.setAttributeMethod(next)}
      >
        <TabsList className="w-full" aria-label="Método de distribuição">
          {METHOD_TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={method} className="flex flex-col gap-4">
          {method === "point-buy" && (
            <dl className="flex gap-8 rounded-lg bg-muted px-4 py-3">
              <div>
                <dt className="text-xs text-muted-foreground">
                  Pontos utilizados
                </dt>
                <dd className="text-xl font-semibold tabular-nums">
                  {pointsSpent} / 10
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Saldo</dt>
                <dd
                  className={cn(
                    "text-xl font-semibold tabular-nums",
                    remainingPoints < 0 && "text-destructive",
                  )}
                >
                  {remainingPoints}
                </dd>
              </div>
            </dl>
          )}
          {method === "roll" && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={actions.rollAttributes}>
                  <Dices />
                  Fazer rolagens
                </Button>
                <HelpToggle label="Como funciona a rolagem?">
                  <p>
                    Role 4d6, descarte o menor dado e some os três restantes. O
                    sistema repete a menor rolagem até a soma dos modificadores
                    atingir pelo menos 6.
                  </p>
                </HelpToggle>
              </div>
              {sortedRollResults.length > 0 && (
                <div className="flex flex-col gap-3 rounded-lg bg-muted p-4">
                  <strong>Resultados — maior para menor</strong>
                  <div className="flex flex-wrap gap-2">
                    {sortedRollResults.map((result) => (
                      <span
                        className="grid min-w-16 justify-items-center rounded-md border bg-card px-3 py-2 text-xs text-muted-foreground"
                        key={result.id}
                      >
                        <strong className="text-lg text-foreground tabular-nums">
                          {signed(result.modifier)}
                        </strong>
                        4d6: {result.roll}
                        {result.rerolls > 0 && <span>Re-rolado</span>}
                      </span>
                    ))}
                  </div>
                  <p>
                    Soma dos modificadores:{" "}
                    <strong>
                      {sortedRollResults.reduce(
                        (sum, result) => sum + result.modifier,
                        0,
                      )}
                    </strong>
                    . Distribua cada resultado uma única vez.
                  </p>
                </div>
              )}
            </>
          )}
          {method === "khalmyr" && (
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={actions.resetKhalmyr}>
                <RotateCcw />
                Zerar atributos
              </Button>
              <p role="status">
                {khalmyrRemaining.length > 0
                  ? `Falta distribuir: ${khalmyrRemaining.map(signed).join(", ")}.`
                  : "Todos os valores foram distribuídos; o 0 fica no atributo restante."}
              </p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {ATTRIBUTE_IDS.map((attribute) => (
              <div
                className="flex min-w-0 flex-col items-center gap-3 rounded-lg border p-3"
                key={attribute}
                role="group"
                aria-label={ATTRIBUTE_LABELS[attribute]}
              >
                <span className="font-medium">
                  {ATTRIBUTE_LABELS[attribute]}
                </span>
                {renderControl(attribute)}
                <small className="text-xs text-muted-foreground">
                  Final:{" "}
                  <strong className="text-foreground tabular-nums">
                    {validation.attributes
                      ? signed(validation.attributes[attribute]!)
                      : "—"}
                  </strong>
                </small>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      <SheetHelper>
        Os modificadores raciais e as escolhas flexíveis são aplicados
        automaticamente após a distribuição.
      </SheetHelper>
    </SheetSection>
  );
}

export default AttributeSection;

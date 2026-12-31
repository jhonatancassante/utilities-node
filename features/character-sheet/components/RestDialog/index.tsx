"use client";

import { useState } from "react";
import { BedIcon } from "lucide-react";

import SelectField from "@/components/SelectField";
import { Button } from "@/components/ui/button";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import ManualAdjustments from "@/features/character-sheet/components/ManualAdjustments";
import NumberField from "@/features/character-sheet/components/NumberField";
import {
  applyRest,
  calculateRest,
  REST_CONDITIONS,
  REST_FOODS,
  type RestChoices,
  type RestConditionId,
  type RestContext,
} from "@/features/character-sheet/lib/rules/rest.ts";
import type { Vitals } from "@/features/character-sheet/lib/vitals.ts";

const toInteger = (text: string) => Math.trunc(Number(text)) || 0;

// Uma noite de sono: o que a ficha sabe já entra na conta, e o que depende da noite
// são as escolhas.
function RestDialog({
  vitals,
  totalMana,
  context,
  onRest,
  onClose,
}: {
  vitals: Vitals;
  totalMana: number;
  context: RestContext;
  onRest: (vitals: Vitals) => void;
  onClose: () => void;
}) {
  const [choices, setChoices] = useState<RestChoices>({
    conditionId: "normal",
    toggled: {},
    foodId: "",
    familyAllies: 0,
    extraHitPoints: 0,
    extraMana: 0,
  });
  const rest = calculateRest(context, choices);
  const change = (next: Partial<RestChoices>) =>
    setChoices({ ...choices, ...next });

  return (
    <GuideDialog
      title="Descansar"
      regionLabel="Descanso"
      onClose={onClose}
      footer={
        <Button
          className="w-full sm:w-auto"
          onClick={() => onRest(applyRest(vitals, rest, totalMana))}
        >
          <BedIcon />
          Descansar (+{rest.hitPoints} PV, +{rest.mana} PM)
        </Button>
      }
    >
      <p role="status">
        Recupera {rest.hitPoints} PV e {rest.mana} PM, sem passar do total.
        {rest.temporaryHitPoints + rest.temporaryMana > 0 &&
          ` Acorda com ${rest.temporaryHitPoints} PV e ${rest.temporaryMana} PM temporários.`}{" "}
        Os pontos temporários de antes e os efeitos ligados acabam.
      </p>
      {rest.automatic.length > 0 && (
        <section aria-label="Já na conta" className="text-sm">
          <h3 className="font-semibold">Já na conta</h3>
          <ul className="list-disc pl-5 text-muted-foreground">
            {rest.automatic.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
        </section>
      )}
      {!rest.unaffected && (
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Condição do descanso"
            value={choices.conditionId}
            onChange={(event) =>
              change({ conditionId: event.target.value as RestConditionId })
            }
          >
            {REST_CONDITIONS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Prato especial do dia"
            value={choices.foodId}
            onChange={(event) => change({ foodId: event.target.value })}
          >
            <option value="">Nenhum</option>
            {REST_FOODS.map(({ id, label, hitPoints, mana }) => (
              <option key={id} value={id}>
                {label} (
                {[hitPoints && "+1 PV", mana && "+1 PM"]
                  .filter(Boolean)
                  .join(" e ")}{" "}
                por nível)
              </option>
            ))}
          </SelectField>
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {rest.toggles.map(({ id, label, checked }) => (
          <CheckboxField
            key={id}
            checked={checked}
            onChange={(next) =>
              change({ toggled: { ...choices.toggled, [id]: next } })
            }
          >
            {label}
          </CheckboxField>
        ))}
      </div>
      {rest.hasFamily && (
        <NumberField
          label="Aliados com Conforto Familiar dormindo por perto"
          min={0}
          max={20}
          value={choices.familyAllies || ""}
          placeholder="0"
          onChange={(event) =>
            change({
              familyAllies: Math.min(
                20,
                Math.max(0, toInteger(event.target.value)),
              ),
            })
          }
        />
      )}
      <ManualAdjustments>
        <NumberField
          label="PV a mais ou a menos"
          value={choices.extraHitPoints || ""}
          placeholder="0"
          onChange={(event) =>
            change({ extraHitPoints: toInteger(event.target.value) })
          }
        />
        <NumberField
          label="PM a mais ou a menos"
          value={choices.extraMana || ""}
          placeholder="0"
          onChange={(event) =>
            change({ extraMana: toInteger(event.target.value) })
          }
        />
      </ManualAdjustments>
    </GuideDialog>
  );
}

export default RestDialog;

"use client";

import { useState } from "react";
import { DicesIcon } from "lucide-react";

import SelectField from "@/components/SelectField";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import ManualAdjustments from "@/features/character-sheet/components/ManualAdjustments";
import MissingMana from "@/features/character-sheet/components/MissingMana";
import NumberField from "@/features/character-sheet/components/NumberField";
import RollResult from "@/features/character-sheet/components/RollResult";
import TextField from "@/features/character-sheet/components/TextField";
import { signed } from "@/features/character-sheet/lib/labels.ts";
import { ATTRIBUTE_LABELS } from "@/features/character-sheet/lib/rules/constants.ts";
import {
  parseDiceFormula,
  rollDie,
  rollFormula,
} from "@/features/character-sheet/lib/rules/dice.ts";
import {
  describeSpellEffect,
  getSpellTests,
  isModifierOn,
  summarizeSpell,
  type SpellCasting,
  type SpellChoices,
} from "@/features/character-sheet/lib/table-tools.ts";
import type { ManaPool } from "@/features/character-sheet/lib/vitals.ts";

const toAmount = (text: string) => Math.max(0, Math.trunc(Number(text)) || 0);

type Result = {
  label: string;
  total: number;
  dice: number[];
  parts?: { label: string; value: number }[];
  note?: string;
};

// Lançar uma magia num botão só: o custo, o limite, a CD e os dados já somam o
// que os itens e poderes dão, e os testes que ela pede são rolados juntos.
function SpellDialog({
  casting,
  mana: pool,
  onClose,
}: {
  casting: SpellCasting;
  mana: ManaPool;
  onClose: () => void;
}) {
  const { spell } = casting;
  const [choices, setChoices] = useState<SpellChoices>({
    counts: {},
    toggled: {},
    catalystId: "",
    roll: 0,
    ritual: false,
    hasFocus: true,
    concentration: "none",
    damage: 0,
  });
  const [extraDice, setExtraDice] = useState("");
  const [results, setResults] = useState<Result[] | null>(null);
  const summary = summarizeSpell(casting, choices);
  const validExtra = !extraDice.trim() || parseDiceFormula(extraDice) !== null;
  const dice = [summary.dice, validExtra && extraDice.trim()]
    .filter(Boolean)
    .join("+");
  const tests = getSpellTests(casting, summary);
  const impossible = tests.filter(({ bonus }) => bonus === null);
  const switches = casting.modifiers.filter(({ choice }) => choice);
  const automatic = summary.applied.filter(({ choice }) => !choice);
  const change = (next: Partial<SpellChoices>) => {
    setChoices({ ...choices, ...next });
    setResults(null);
  };
  const setCount = (id: string, count: number) =>
    change({ counts: { ...choices.counts, [id]: count } });
  const affordable = summary.mana <= pool.available;
  const cast = () => {
    const rolled: Result[] = [];

    pool.spend(summary.mana, spell.name);
    for (const { skill, reason, bonus, difficulty } of tests) {
      const die = rollDie(20);
      const total = die + (bonus || 0);
      // 20 natural sempre passa e 1 natural sempre falha.
      const success = die === 20 || (die !== 1 && total >= difficulty);

      rolled.push({
        label: `${skill} ${reason}, CD ${difficulty}`,
        total,
        dice: [die],
        parts: [{ label: skill, value: bonus || 0 }],
        note: success
          ? "Passou!"
          : "Falhou: a magia é perdida, mas os PM são gastos.",
      });
      if (!success) {
        setResults(rolled);
        return;
      }
    }
    if (dice) {
      const { total, dice: values } = rollFormula(dice);

      rolled.push({ label: `Resultado (${dice})`, total, dice: values });
    }
    setResults(rolled);
  };

  return (
    <GuideDialog
      title={`Lançar ${spell.name}`}
      regionLabel="Magia"
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-3">
          <div role="status" className="grid gap-2 empty:hidden">
            {results?.map((result) => (
              <RollResult key={result.label} {...result} />
            ))}
            {results?.length === 0 && (
              <p className="text-center">
                Magia lançada. Ela não pede rolagem sua.
              </p>
            )}
          </div>
          {!affordable && (
            <MissingMana cost={summary.mana} available={pool.available} />
          )}
          <Button
            className="w-full sm:w-auto sm:self-start"
            disabled={
              !validExtra ||
              !affordable ||
              summary.errors.length > 0 ||
              impossible.length > 0
            }
            onClick={cast}
          >
            <DicesIcon />
            {results ? "Lançar de novo" : "Lançar"} ({summary.mana} PM)
          </Button>
        </div>
      }
    >
      <dl className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        {[
          ["Custo", `${summary.mana} PM`],
          ["Limite", `${summary.manaLimit} PM`],
          ["CD", summary.difficulty ?? "—"],
          ["Dados", dice || "—"],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-semibold wrap-anywhere text-primary tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">
        {[
          casting.attribute &&
            `Atributo-chave: ${ATTRIBUTE_LABELS[casting.attribute]} ${signed(casting.attributeValue)}`,
          spell.resistance && `Resistência: ${spell.resistance}`,
          spell.execution && `Execução: ${spell.execution}`,
          summary.executionMinutes &&
            `Ritual: ${summary.executionMinutes} minutos e T$ ${summary.ritualMaterialCost} em materiais`,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {(summary.errors.length > 0 || impossible.length > 0) && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>
            {summary.errors.map((error) => (
              <p key={error}>{error}</p>
            ))}
            {impossible.map(({ skill, reason }) => (
              <p key={reason}>
                Precisa de um teste de {skill} {reason}, que só quem é treinado
                pode fazer.
              </p>
            ))}
          </AlertDescription>
        </Alert>
      )}
      {automatic.length > 0 && (
        <section aria-label="Já somado" className="text-sm">
          <h3 className="font-semibold">Já somado</h3>
          <ul className="list-disc pl-5 text-muted-foreground">
            {automatic.map((rule) => (
              <li key={`${rule.id}-${rule.label}`}>
                {rule.label}: {describeSpellEffect(rule.effect)}
              </li>
            ))}
          </ul>
        </section>
      )}
      {casting.rolls.length > 1 && (
        <SelectField
          label="O que rolar"
          value={choices.roll}
          onChange={(event) => change({ roll: Number(event.target.value) })}
        >
          {casting.rolls.map(({ dice, label }, index) => (
            <option key={dice} value={index}>
              {label}
            </option>
          ))}
        </SelectField>
      )}

      {casting.options.length > 0 && (
        <section aria-label="Aprimoramentos" className="flex flex-col gap-2">
          <h3 className="font-semibold">Aprimoramentos</h3>
          {casting.options.map((option) => {
            const count = choices.counts[option.id] || 0;
            const locked = option.minimumCircle > casting.highestCircle;

            return option.repeatable && !locked ? (
              <div key={option.id} className="rounded-lg border bg-card p-3">
                <NumberField
                  label={`${option.label} — quantas vezes`}
                  min={0}
                  max={20}
                  value={count || ""}
                  placeholder="0"
                  onChange={(event) =>
                    setCount(
                      option.id,
                      Math.min(20, toAmount(event.target.value)),
                    )
                  }
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  {option.description}
                </p>
              </div>
            ) : (
              <CheckboxField
                key={option.id}
                checked={count > 0}
                disabled={locked}
                description={option.description}
                onChange={(checked) => setCount(option.id, checked ? 1 : 0)}
              >
                {option.label}
              </CheckboxField>
            );
          })}
        </section>
      )}

      {(switches.length > 0 || casting.catalysts.length > 0) && (
        <section aria-label="Itens e poderes" className="flex flex-col gap-2">
          <h3 className="font-semibold">Itens e poderes</h3>
          {casting.catalysts.length > 0 && (
            <SelectField
              label="Catalisador (gasta 1)"
              value={choices.catalystId}
              onChange={(event) => change({ catalystId: event.target.value })}
            >
              <option value="">Nenhum</option>
              {casting.catalysts.map(({ id, label, effect }) => (
                <option key={id} value={id}>
                  {label} ({describeSpellEffect(effect)})
                </option>
              ))}
            </SelectField>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {switches.map((rule) => (
              <CheckboxField
                key={rule.id}
                checked={isModifierOn(rule, choices)}
                description={describeSpellEffect(rule.effect)}
                onChange={(checked) =>
                  change({
                    toggled: { ...choices.toggled, [rule.id]: checked },
                  })
                }
              >
                {rule.label}
              </CheckboxField>
            ))}
          </div>
        </section>
      )}

      <section aria-label="Situação" className="flex flex-col gap-3">
        <h3 className="font-semibold">Situação</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Concentração"
            value={choices.concentration}
            onChange={(event) =>
              change({
                concentration: event.target
                  .value as SpellChoices["concentration"],
              })
            }
          >
            <option value="none">Sem problemas</option>
            <option value="damage">Sofreu dano ao lançar</option>
            <option value="difficult">Condição ruim</option>
            <option value="terrible">Condição terrível</option>
          </SelectField>
          {choices.concentration === "damage" && (
            <NumberField
              label="Dano sofrido"
              min={0}
              value={choices.damage || ""}
              placeholder="0"
              onChange={(event) =>
                change({ damage: toAmount(event.target.value) })
              }
            />
          )}
        </div>
        {casting.canCastRitual && (
          <CheckboxField
            checked={choices.ritual}
            onChange={(ritual) => change({ ritual })}
          >
            Lançar como ritual (dobra o limite de PM)
          </CheckboxField>
        )}
        {casting.classId === "arcanist" && casting.classPath === "witch" && (
          <CheckboxField
            checked={choices.hasFocus}
            onChange={(hasFocus) => change({ hasFocus })}
          >
            Está com o foco
          </CheckboxField>
        )}
      </section>
      <ManualAdjustments>
        <TextField
          label="Dados extras"
          value={extraDice}
          placeholder="Ex.: 1d6 ou 3"
          errorId="spell-dice-error"
          error={validExtra ? "" : "Escreva como 1d6, 3 ou 4d8+4."}
          onChange={(event) => {
            setExtraDice(event.target.value);
            setResults(null);
          }}
        />
      </ManualAdjustments>
    </GuideDialog>
  );
}

export default SpellDialog;

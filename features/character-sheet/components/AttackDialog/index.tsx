"use client";

import { useState } from "react";
import { DicesIcon } from "lucide-react";

import SelectField from "@/components/SelectField";
import { Button } from "@/components/ui/button";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import ManualAdjustments from "@/features/character-sheet/components/ManualAdjustments";
import MissingMana from "@/features/character-sheet/components/MissingMana";
import NumberField from "@/features/character-sheet/components/NumberField";
import RollResult from "@/features/character-sheet/components/RollResult";
import TextField from "@/features/character-sheet/components/TextField";
import { signed } from "@/features/character-sheet/lib/labels.ts";
import {
  calculateAttack,
  describeAttackDie,
  multiplyDamage,
  type AttackMode,
} from "@/features/character-sheet/lib/rules/attacks.ts";
import {
  parseDiceFormula,
  rollDie,
  rollFormula,
} from "@/features/character-sheet/lib/rules/dice.ts";
import {
  describeAttackOption,
  describeCritical,
  type SheetAttack,
} from "@/features/character-sheet/lib/table-tools.ts";

import type { ManaPool } from "@/features/character-sheet/lib/vitals.ts";

const MODE_LABELS: Readonly<Record<AttackMode, string>> = {
  melee: "Corpo a corpo (Luta)",
  ranged: "À distância (Pontaria)",
};
const sum = (parts: readonly { value: number }[]) =>
  parts.reduce((total, { value }) => total + value, 0);

// Um botão rola o ataque e o dano, já com o crítico. O que vale sempre vem da
// ficha; o que depende da cena são as chaves.
function AttackDialog({
  attack,
  effects,
  mana: pool,
  active,
  onActiveChange,
  onClose,
}: {
  attack: SheetAttack;
  // O que está valendo na cena, já pago.
  effects: readonly string[];
  mana: ManaPool;
  // Habilidades ligadas para cada ataque: ficam de um para o outro.
  active: string[];
  onActiveChange: (active: string[]) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState(attack.modes[0]!);
  const [twoHanded, setTwoHanded] = useState(attack.input.twoHanded);
  const [attackBonus, setAttackBonus] = useState("");
  const [extraDamage, setExtraDamage] = useState("");
  const [roll, setRoll] = useState<{
    die: number;
    damage: ReturnType<typeof rollFormula> | null;
  } | null>(null);

  const [specialAttackMana, setSpecialAttackMana] = useState<number>();

  const result = calculateAttack({
    ...attack.input,
    mode,
    twoHanded,
    specialAttackMana,
    active: [...effects, ...active],
  });
  const options = result.options.filter(
    ({ lasts, automatic }) => !lasts && !automatic,
  );
  const attackParts = [
    ...result.attackParts,
    { label: "Ajuste", value: Math.trunc(Number(attackBonus)) || 0 },
  ];
  const outcome = roll && describeAttackDie(roll.die, result.threat);
  const validExtra =
    !extraDamage.trim() || parseDiceFormula(extraDamage) !== null;
  const mana = options
    .filter(({ id }) => active.includes(id))
    .reduce((total, option) => total + option.mana, 0);
  // Uma escolha nova depois de rolar deixaria o resultado antigo na tela.
  const choose =
    <Value,>(set: (value: Value) => void) =>
    (value: Value) => {
      set(value);
      setRoll(null);
    };
  const affordable = mana <= pool.available;
  const rollAttack = () => {
    pool.spend(mana, attack.name);

    const die = rollDie(20);
    const kind = describeAttackDie(die, result.threat);
    const formula = [
      result.damage &&
        (kind === "critical"
          ? multiplyDamage(result.damage, result.multiplier)
          : result.damage),
      result.extraDamage,
      extraDamage.trim(),
    ]
      .filter(Boolean)
      .join("+");

    setRoll({
      die,
      damage: result.damage && kind !== "miss" ? rollFormula(formula) : null,
    });
  };

  return (
    <GuideDialog
      title={`Atacar: ${attack.name}`}
      regionLabel="Ataque"
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-3">
          <div
            role="status"
            className="grid auto-cols-fr grid-flow-col gap-2 empty:hidden"
          >
            {roll && (
              <RollResult
                label="Teste de ataque"
                total={roll.die + sum(attackParts)}
                dice={[roll.die]}
                parts={attackParts}
                note={
                  outcome === "miss"
                    ? "1 natural: errou."
                    : outcome === "critical"
                      ? `${roll.die === 20 ? "20 natural: acertou! " : ""}Se acertar a Defesa, é um acerto crítico.`
                      : null
                }
              />
            )}
            {roll?.damage && (
              <RollResult
                label={
                  outcome === "critical"
                    ? `Dano do crítico (x${result.multiplier})`
                    : "Dano, se acertar"
                }
                total={Math.max(0, roll.damage.total + sum(result.damageParts))}
                dice={roll.damage.dice}
                parts={result.damageParts}
              />
            )}
          </div>
          {!affordable && (
            <MissingMana cost={mana} available={pool.available} />
          )}
          <Button
            className="w-full sm:w-auto sm:self-start"
            disabled={!validExtra || !affordable}
            onClick={rollAttack}
          >
            <DicesIcon />
            {roll ? "Atacar de novo" : "Atacar"}
            {mana > 0 && ` (${mana} PM)`}
          </Button>
        </div>
      }
    >
      <p>
        Ataque {signed(result.attack)}
        {result.damage
          ? ` · Dano ${result.damage}${result.extraDamage ? ` + ${result.extraDamage}` : ""}${result.damageBonus ? ` ${signed(result.damageBonus)}` : ""} · Crítico ${describeCritical(result)}`
          : " · Esta arma não causa dano"}
      </p>
      {attack.modes.length > 1 && (
        <SelectField
          label="Como atacar"
          value={mode}
          onChange={(event) =>
            choose(setMode)(event.target.value as AttackMode)
          }
        >
          {attack.modes.map((id) => (
            <option key={id} value={id}>
              {MODE_LABELS[id]}
            </option>
          ))}
        </SelectField>
      )}
      {(attack.adaptable || options.length > 0) && (
        <section aria-label="Neste ataque" className="flex flex-col gap-2">
          <h3 className="font-semibold">Neste ataque</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {attack.adaptable && (
              <CheckboxField
                checked={Boolean(twoHanded)}
                onChange={choose(setTwoHanded)}
              >
                Usar com as duas mãos
              </CheckboxField>
            )}
            {options.map((option) => (
              <CheckboxField
                key={option.id}
                checked={active.includes(option.id)}
                description={describeAttackOption(option)}
                onChange={(checked) =>
                  choose(onActiveChange)(
                    checked
                      ? [...active, option.id]
                      : active.filter((id) => id !== option.id),
                  )
                }
              >
                {option.label}
              </CheckboxField>
            ))}
          </div>
          {result.maxSpecialAttackMana > 1 &&
            (active.includes("special-attack") ||
              active.includes("special-damage")) && (
              <SelectField
                label="PM no Ataque Especial"
                value={specialAttackMana ?? result.maxSpecialAttackMana}
                onChange={(event) =>
                  choose(setSpecialAttackMana)(Number(event.target.value))
                }
              >
                {Array.from(
                  { length: result.maxSpecialAttackMana },
                  (_, index) => index + 1,
                ).map((amount) => (
                  <option key={amount} value={amount}>
                    {amount} PM (+{4 * amount})
                  </option>
                ))}
              </SelectField>
            )}
        </section>
      )}
      <ManualAdjustments>
        <NumberField
          label="Bônus no ataque"
          value={attackBonus}
          placeholder="0"
          onChange={(event) => choose(setAttackBonus)(event.target.value)}
        />
        <TextField
          label="Dano extra"
          value={extraDamage}
          placeholder="Ex.: 1d6 ou 3"
          errorId="extra-damage-error"
          error={validExtra ? "" : "Escreva como 1d6, 3 ou 2d8+3."}
          onChange={(event) => choose(setExtraDamage)(event.target.value)}
        />
      </ManualAdjustments>
    </GuideDialog>
  );
}

export default AttackDialog;

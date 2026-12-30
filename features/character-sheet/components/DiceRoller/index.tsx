import { Button } from "@/components/ui/button";
import { SheetHelper } from "@/features/character-sheet/components/SheetSection";
import {
  isFixedMoney,
  rollMoney,
} from "@/features/character-sheet/lib/rules/dice.ts";

type DiceRollerProps = {
  dice: string;
  onRoll?: (total: number) => void;
  lastResult: number;
};

function DiceRoller({ dice, onRoll, lastResult }: DiceRollerProps) {
  const fixed = isFixedMoney(dice);

  return (
    <>
      <SheetHelper>
        Dinheiro concedido pela origem: {fixed ? "some" : "role"} {dice}{" "}
        {fixed ? "" : "e some "}ao saldo inicial.
      </SheetHelper>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => onRoll?.(rollMoney(dice))}>
          {fixed ? "Somar" : "Rolar"} {dice}
        </Button>
        {lastResult > 0 && <strong>Dinheiro da origem: T$ {lastResult}</strong>}
      </div>
    </>
  );
}

export default DiceRoller;

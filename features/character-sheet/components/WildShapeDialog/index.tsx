"use client";

import { useState } from "react";
import { DicesIcon, PawPrintIcon } from "lucide-react";

import SelectField from "@/components/SelectField";
import { Button } from "@/components/ui/button";
import AttackDialog from "@/features/character-sheet/components/AttackDialog";
import FactList from "@/features/character-sheet/components/FactList";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import MissingMana from "@/features/character-sheet/components/MissingMana";
import type { ManaPool } from "@/features/character-sheet/lib/vitals.ts";
import { druidWildShapeForms } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import {
  buildWildShape,
  describeWildShape,
  getMovementLabel,
  getWildShapeTiers,
  type TableContext,
  type WildShapeTierId,
} from "@/features/character-sheet/lib/table-tools.ts";

// Escolhe a forma e mostra como o personagem fica, com o ataque dela.
function WildShapeDialog({
  context,
  effects,
  mana,
  onClose,
}: {
  context: TableContext;
  effects: readonly string[];
  mana: ManaPool;
  onClose: () => void;
}) {
  const tiers = getWildShapeTiers(context);
  const [formId, setFormId] = useState(context.wildShapeFormId);
  const [tierId, setTierId] = useState<WildShapeTierId>(tiers.at(-1)!.id);
  const [movement, setMovement] = useState("");
  const [attacking, setAttacking] = useState(false);
  const [active, setActive] = useState<string[]>([]);
  const movementOptions = Object.entries(
    druidWildShapeForms[formId]![tierId].movementOptions || {},
  );
  // Cada patamar da forma veloz tem deslocamentos diferentes.
  const movementType =
    movementOptions.find(([id]) => id === movement)?.[0] ??
    movementOptions[0]?.[0];
  const shape = buildWildShape(context, {
    formId,
    tier: tierId,
    movementType,
  });

  const cost = tiers.find(({ id }) => id === tierId)!.mana;

  if (attacking && shape.attack) {
    return (
      <AttackDialog
        attack={shape.attack}
        effects={effects}
        mana={mana}
        active={active}
        onActiveChange={setActive}
        onClose={() => setAttacking(false)}
      />
    );
  }

  return (
    <GuideDialog
      title="Forma Selvagem"
      regionLabel="Detalhes da forma"
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-3">
          {cost > mana.available && (
            <MissingMana cost={cost} available={mana.available} />
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={cost > mana.available}
              onClick={() => mana.spend(cost, "Forma Selvagem")}
            >
              <PawPrintIcon />
              Assumir a forma ({cost} PM)
            </Button>
            {shape.attack && (
              <Button onClick={() => setAttacking(true)}>
                <DicesIcon />
                Atacar nesta forma
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label="Forma"
          value={formId}
          onChange={(event) => setFormId(event.target.value)}
        >
          {Object.entries(druidWildShapeForms).map(([id, { name }]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Patamar"
          value={tierId}
          onChange={(event) => setTierId(event.target.value as WildShapeTierId)}
        >
          {tiers.map(({ id, name, mana }) => (
            <option key={id} value={id}>
              {name} ({mana} PM)
            </option>
          ))}
        </SelectField>
        {movementOptions.length > 0 && (
          <SelectField
            label="Benefício"
            value={movementType}
            onChange={(event) => setMovement(event.target.value)}
          >
            {movementOptions.map(([id, meters]) => (
              <option key={id} value={id}>
                {getMovementLabel(id)} ({meters} m)
              </option>
            ))}
          </SelectField>
        )}
      </div>
      <FactList facts={describeWildShape(shape)} />
      {shape.rules.dualAttackPenalty && (
        <p>
          Ao agredir, pode atacar com as duas armas, com{" "}
          {shape.rules.dualAttackPenalty} em todos os testes de ataque até o seu
          próximo turno.
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        Custa uma ação completa. Na forma, você não fala, não empunha itens nem
        lança magias (a menos que tenha Magia Natural), mas mantém os efeitos do
        que está vestindo. Assumir a forma só desconta os PM: use estes números
        enquanto a forma durar.
      </p>
    </GuideDialog>
  );
}

export default WildShapeDialog;

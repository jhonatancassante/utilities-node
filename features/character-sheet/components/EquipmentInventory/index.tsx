"use client";

import { useEffect, useMemo } from "react";

import CarriedItems from "@/features/character-sheet/components/CarriedItems";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import type { CreationView } from "@/features/character-sheet/lib/creation-view.ts";
import type { DraftEquipment } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  collectProficiencies,
  isWeaponProficient,
} from "@/features/character-sheet/lib/rules/proficiency.ts";
import {
  getStartingChoices,
  wearsStartingArmor,
  type OriginItemChoice,
} from "@/features/character-sheet/lib/rules/starting-items.ts";
import OriginEquipment from "@/features/character-sheet/components/OriginEquipment";
import StartingEquipment from "@/features/character-sheet/components/StartingEquipment";

type EquipmentInventoryProps = {
  value?: Partial<DraftEquipment>;
  onChange: (equipment: DraftEquipment) => void;
  onStartingEquipmentChange: CharacterCreation["actions"]["applyStartingEquipment"];
  onOriginMoneyChange?: (total: number) => void;
  originMoneyBonus?: number;
  classId: string;
  originId: string;
  summary: CreationView["summaryEquipmentLoad"];
  movement: CreationView["summaryMovement"];
  trainedSkillIds?: string[];
  getFieldErrors: CharacterCreation["getFieldErrors"];
};

function EquipmentInventory({
  value = {},
  onChange,
  onStartingEquipmentChange,
  onOriginMoneyChange,
  originMoneyBonus = 0,
  classId,
  originId,
  summary,
  movement,
  trainedSkillIds,
  getFieldErrors,
}: EquipmentInventoryProps) {
  const savedStarting = value.startingEquipment;
  const choices = getStartingChoices({
    classId,
    originId,
    startingEquipment: savedStarting,
  });
  const equipment: DraftEquipment = {
    ...value,
    armorId: value.armorId || "",
    shieldId: value.shieldId || "",
    items: Array.isArray(value.items) ? value.items : [],
  };
  const selectedClass = classes[classId];
  const originEntries = useMemo(
    () => originStartingEquipment[originId] || [],
    [originId],
  );
  // Itens mágicos específicos não são equipamento inicial.
  const simpleWeapons = useMemo(() => {
    const proficiencies = collectProficiencies({
      base: selectedClass?.proficiencies,
    });

    return weapons.filter(
      (weapon) =>
        weapon.proficiency === "simple" &&
        !weapon.specific &&
        isWeaponProficient(weapon, proficiencies),
    );
  }, [selectedClass]);
  const martialWeapons = useMemo(
    () =>
      weapons.filter(
        ({ proficiency, specific }) => proficiency === "martial" && !specific,
      ),
    [],
  );
  // Só fichas gravadas antes de a troca de classe e origem cuidar disto chegam
  // aqui sem os itens iniciais ou com os de outra classe ou origem.
  const outdated =
    savedStarting?.classId !== classId || savedStarting.originId !== originId;
  useEffect(() => {
    if (outdated) {
      onStartingEquipmentChange();
    }
  }, [outdated, onStartingEquipmentChange]);

  function updateOriginChoice(index: number, changes: OriginItemChoice) {
    onStartingEquipmentChange({
      origin: { [index]: { ...choices.origin[index], ...changes } },
    });
  }

  return (
    <>
      <StartingEquipment
        classId={classId}
        selectedClass={selectedClass}
        classChoices={choices.class}
        onChange={(changes) => onStartingEquipmentChange({ class: changes })}
        simpleWeapons={simpleWeapons}
        martialWeapons={martialWeapons}
        wearsStartingArmor={wearsStartingArmor(classId)}
      />
      <OriginEquipment
        originId={originId}
        originEntries={originEntries}
        originChoices={choices.origin}
        updateOriginChoice={updateOriginChoice}
        error={getFieldErrors("originEquipment").join(" ")}
        onOriginMoneyChange={onOriginMoneyChange}
        originMoneyBonus={originMoneyBonus}
        trainedSkillIds={trainedSkillIds}
      />

      <CarriedItems
        equipment={equipment}
        onChange={onChange}
        classId={classId}
        summary={summary}
        movement={movement}
        lockStartingQuantity
        getFieldErrors={getFieldErrors}
      />
    </>
  );
}

export default EquipmentInventory;

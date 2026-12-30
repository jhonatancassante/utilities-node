import type { Dispatch, SetStateAction } from "react";

import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import type { ClassEquipmentChoices } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.ts";
import type { CharacterClass } from "@/features/character-sheet/lib/rules/data/classes.ts";
import type { Weapon } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  toArmorOption,
  toWeaponOption,
} from "@/features/character-sheet/lib/rules/inventory-catalog.ts";

import InventorySection, {
  InventoryGrid,
  InventoryNote,
} from "@/features/character-sheet/components/InventorySection";

type StartingEquipmentProps = {
  classId: string;
  selectedClass?: CharacterClass;
  classChoices: ClassEquipmentChoices;
  setClassChoices: Dispatch<SetStateAction<ClassEquipmentChoices>>;
  simpleWeapons: Weapon[];
  martialWeapons: Weapon[];
  wearsStartingArmor: boolean;
};

const startingArmors = [
  "leather-armor",
  "studded-leather",
  "fur-armor",
  "scale-mail",
].map((armorId) => armors.find(({ id }) => id === armorId)!);

function StartingEquipment({
  classId,
  selectedClass,
  classChoices,
  setClassChoices,
  simpleWeapons,
  martialWeapons,
  wearsStartingArmor,
}: StartingEquipmentProps) {
  return (
    <InventorySection title="Equipamento inicial da classe">
      <InventoryNote>
        Mochila, saco de dormir e traje de viajante são adicionados
        automaticamente. As armas e a armadura seguem as proficiências da
        classe.
      </InventoryNote>
      <InventoryGrid>
        <PowerChoiceList
          label="Arma simples"
          name="Arma simples"
          compact
          allowEmpty={false}
          options={simpleWeapons.map(toWeaponOption)}
          selected={classChoices.simpleWeaponId}
          onChange={(value) =>
            setClassChoices((current) => ({
              ...current,
              simpleWeaponId: value,
            }))
          }
        />
        {selectedClass?.proficiencies.includes("martial-weapons") && (
          <PowerChoiceList
            label="Arma marcial"
            name="Arma marcial"
            compact
            allowEmpty={false}
            options={martialWeapons.map(toWeaponOption)}
            selected={classChoices.martialWeaponId}
            onChange={(value) =>
              setClassChoices((current) => ({
                ...current,
                martialWeaponId: value,
              }))
            }
          />
        )}
        {classId !== "arcanist" && (
          <PowerChoiceList
            label="Armadura inicial"
            name="Armadura inicial"
            compact
            allowEmpty={!wearsStartingArmor}
            options={startingArmors
              .filter(
                ({ category }) =>
                  category !== "heavy" ||
                  selectedClass?.proficiencies.includes("heavy-armor"),
              )
              .map(toArmorOption)}
            selected={classChoices.armorId}
            onChange={(value) =>
              setClassChoices((current) => ({
                ...current,
                armorId: value,
              }))
            }
          />
        )}
      </InventoryGrid>
      {selectedClass?.proficiencies.includes("shields") && (
        <InventoryNote>
          Escudo leve adicionado automaticamente por sua proficiência.
        </InventoryNote>
      )}
      {classId !== "arcanist" && !wearsStartingArmor && (
        <InventoryNote>
          Sua classe não usa armaduras leves: a armadura inicial fica guardada
          na mochila.
        </InventoryNote>
      )}
      {classId === "arcanist" && (
        <InventoryNote>Arcanistas começam sem armadura.</InventoryNote>
      )}
    </InventorySection>
  );
}

export default StartingEquipment;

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

import {
  SheetFieldGrid,
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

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
    <SheetSubSection as="section">
      <h3>Equipamento inicial da classe</h3>
      <SheetHelper>
        Mochila, saco de dormir e traje de viajante são adicionados
        automaticamente. As armas e a armadura seguem as proficiências da
        classe.
      </SheetHelper>
      <SheetFieldGrid>
        <PowerChoiceList
          label="Arma simples"
          name="Arma simples"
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
      </SheetFieldGrid>
      {selectedClass?.proficiencies.includes("shields") && (
        <SheetHelper>
          Escudo leve adicionado automaticamente por sua proficiência.
        </SheetHelper>
      )}
      {classId !== "arcanist" && !wearsStartingArmor && (
        <SheetHelper>
          Sua classe não usa armaduras leves: a armadura inicial fica guardada
          na mochila.
        </SheetHelper>
      )}
      {classId === "arcanist" && (
        <SheetHelper>Arcanistas começam sem armadura.</SheetHelper>
      )}
    </SheetSubSection>
  );
}

export default StartingEquipment;

import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";

import InventorySection, {
  InventoryGrid,
  InventoryNote,
} from "@/features/character-sheet/components/InventorySection";

const startingArmorOptions = [
  ["leather-armor", "Armadura de couro"],
  ["studded-leather", "Couro batido"],
  ["fur-armor", "Gibão de peles"],
  ["scale-mail", "Brunea (armadura pesada)", true],
].map(([id, name, heavy = false]) => ({
  id,
  name,
  heavy,
  source: armors.find((armor) => armor.id === id)?.source,
}));

function StartingEquipment({
  classId,
  selectedClass,
  classChoices,
  setClassChoices,
  simpleWeapons,
  martialWeapons,
  wearsStartingArmor,
}) {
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
          options={simpleWeapons}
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
            options={martialWeapons}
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
            options={startingArmorOptions.filter(
              ({ heavy }) =>
                !heavy || selectedClass?.proficiencies.includes("heavy-armor"),
            )}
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

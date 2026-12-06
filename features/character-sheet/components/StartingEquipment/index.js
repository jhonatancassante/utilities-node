import SelectField from "@/components/SelectField";
import {} from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import {} from "@/features/character-sheet/lib/rules/starting-items.js";

import InventorySection, {
  InventoryGrid,
  InventoryNote,
} from "@/features/character-sheet/components/InventorySection";

function StartingEquipment({
  classId,
  selectedClass,
  classChoices,
  setClassChoices,
  simpleWeapons,
  martialWeapons,
}) {
  return (
    <InventorySection title="Equipamento inicial da classe">
      <InventoryNote>
        Mochila, saco de dormir e traje de viajante são adicionados
        automaticamente. As armas e a armadura seguem as proficiências da
        classe.
      </InventoryNote>
      <InventoryGrid>
        <SelectField
          label="Arma simples"
          compact
          value={classChoices.simpleWeaponId}
          onChange={(event) =>
            setClassChoices((current) => ({
              ...current,
              simpleWeaponId: event.target.value,
            }))
          }
        >
          {simpleWeapons.map((weapon) => (
            <option value={weapon.id} key={weapon.id}>
              {weapon.name}
            </option>
          ))}
        </SelectField>
        {selectedClass?.proficiencies.includes("martial-weapons") && (
          <SelectField
            label="Arma marcial"
            compact
            value={classChoices.martialWeaponId}
            onChange={(event) =>
              setClassChoices((current) => ({
                ...current,
                martialWeaponId: event.target.value,
              }))
            }
          >
            {martialWeapons.map((weapon) => (
              <option value={weapon.id} key={weapon.id}>
                {weapon.name}
              </option>
            ))}
          </SelectField>
        )}
        {classId !== "arcanist" && (
          <SelectField
            label="Armadura inicial"
            compact
            value={classChoices.armorId}
            onChange={(event) =>
              setClassChoices((current) => ({
                ...current,
                armorId: event.target.value,
              }))
            }
          >
            <option value="leather-armor">Armadura de couro</option>
            <option value="studded-leather">Couro batido</option>
            <option value="fur-armor">Gibão de peles</option>
            {selectedClass?.proficiencies.includes("heavy-armor") && (
              <option value="scale-mail">Brunea (armadura pesada)</option>
            )}
          </SelectField>
        )}
      </InventoryGrid>
      {selectedClass?.proficiencies.includes("shields") && (
        <InventoryNote>
          Escudo leve adicionado automaticamente por sua proficiência.
        </InventoryNote>
      )}
      {classId === "arcanist" && (
        <InventoryNote>Arcanistas começam sem armadura.</InventoryNote>
      )}
    </InventorySection>
  );
}

export default StartingEquipment;

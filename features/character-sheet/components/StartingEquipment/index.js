import SelectField from "@/components/SelectField";
import {} from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import {} from "@/features/character-sheet/lib/rules/starting-items.js";

import styles from "@/features/character-sheet/components/EquipmentInventory/EquipmentInventory.module.css";

function StartingEquipment({
  classId,
  selectedClass,
  classChoices,
  setClassChoices,
  simpleWeapons,
  martialWeapons,
}) {
  return (
    <section className={styles.startingSection}>
      <h3>Equipamento inicial da classe</h3>
      <p className={styles.note}>
        Mochila, saco de dormir e traje de viajante são adicionados
        automaticamente. As armas e a armadura seguem as proficiências da
        classe.
      </p>
      <div className={styles.equipmentGrid}>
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
      </div>
      {selectedClass?.proficiencies.includes("shields") && (
        <p className={styles.note}>
          Escudo leve adicionado automaticamente por sua proficiência.
        </p>
      )}
      {classId === "arcanist" && (
        <p className={styles.note}>Arcanistas começam sem armadura.</p>
      )}
    </section>
  );
}

export default StartingEquipment;

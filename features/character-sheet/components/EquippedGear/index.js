import SelectField from "@/components/SelectField";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";

import styles from "@/features/character-sheet/components/EquipmentInventory/EquipmentInventory.module.css";

function describe(armor) {
  return `${armor.name} — Defesa +${armor.defenseBonus}, penalidade ${armor.armorPenalty}`;
}

// Armadura vestida e escudo equipado: só aparece o que está na lista de itens.
function EquippedGear({ equipment, onChange }) {
  const listedIds = new Set(
    equipment.items.filter(({ type }) => type === "armor").map(({ id }) => id),
  );
  // O valor atual entra mesmo que não esteja listado, para o campo não ficar
  // com um valor sem opção correspondente.
  const available = (isShield, currentId) =>
    armors.filter(
      (armor) =>
        (armor.category === "shield") === isShield &&
        (listedIds.has(armor.id) || armor.id === currentId),
    );

  return (
    <div className={styles.equipmentGrid}>
      <SelectField
        label="Armadura vestida"
        compact
        value={equipment.armorId}
        onChange={(event) => onChange({ armorId: event.target.value })}
      >
        <option value="">Nenhuma</option>
        {available(false, equipment.armorId).map((armor) => (
          <option value={armor.id} key={armor.id}>
            {describe(armor)}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Escudo equipado"
        compact
        value={equipment.shieldId}
        onChange={(event) => onChange({ shieldId: event.target.value })}
      >
        <option value="">Nenhum</option>
        {available(true, equipment.shieldId).map((shield) => (
          <option value={shield.id} key={shield.id}>
            {describe(shield)}
          </option>
        ))}
      </SelectField>
    </div>
  );
}

export default EquippedGear;

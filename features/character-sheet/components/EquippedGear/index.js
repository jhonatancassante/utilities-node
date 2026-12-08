import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";

import { InventoryGrid } from "@/features/character-sheet/components/InventorySection";

function describe(armor) {
  return `${armor.name} — Defesa +${armor.defenseBonus}, penalidade ${armor.armorPenalty}`;
}

function toGearOptions(list) {
  return list.map((armor) => ({
    id: armor.id,
    name: describe(armor),
    source: armor.source,
  }));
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
    <InventoryGrid>
      <PowerChoiceList
        label="Armadura vestida"
        name="Armadura vestida"
        compact
        emptyLabel="Nenhuma"
        options={toGearOptions(available(false, equipment.armorId))}
        selected={equipment.armorId}
        onChange={(value) => onChange({ armorId: value })}
      />
      <PowerChoiceList
        label="Escudo equipado"
        name="Escudo equipado"
        compact
        emptyLabel="Nenhum"
        options={toGearOptions(available(true, equipment.shieldId))}
        selected={equipment.shieldId}
        onChange={(value) => onChange({ shieldId: value })}
      />
    </InventoryGrid>
  );
}

export default EquippedGear;

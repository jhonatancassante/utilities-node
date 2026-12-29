import EnchantmentPicker from "@/features/character-sheet/components/EnchantmentPicker";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import type { DraftEquipment } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { getEnchantableKind } from "@/features/character-sheet/lib/rules/enchantments.ts";
import { getCompatibleMaterials } from "@/features/character-sheet/lib/rules/equipment.ts";
import {
  armors,
  type Armor,
} from "@/features/character-sheet/lib/rules/data/armors.ts";
import { describeArmor } from "@/features/character-sheet/lib/rules/inventory-catalog.ts";

import { InventoryGrid } from "@/features/character-sheet/components/InventorySection";

type EquippedGearProps = {
  equipment: DraftEquipment;
  onChange: (changes: Partial<DraftEquipment>) => void;
  armorError?: string;
  shieldError?: string;
};

function toMaterialOptions(piece?: Armor) {
  if (!piece || piece.specific) {
    return [];
  }

  return getCompatibleMaterials({
    itemCategory: piece.category === "shield" ? "shield" : "armor",
    itemId: piece.id,
    armorCategory: piece.category,
  }).map((material) => ({
    id: material.id,
    name: material.name,
    source: material.source,
  }));
}

function toGearOptions(list: readonly Armor[]) {
  return list.map((armor) => ({
    id: armor.id,
    name: `${armor.name} — ${describeArmor(armor)}`,
    source: armor.source,
  }));
}

// Armadura vestida e escudo equipado: só aparece o que está na lista de itens.
function EquippedGear({
  equipment,
  onChange,
  armorError,
  shieldError,
}: EquippedGearProps) {
  const listedIds = new Set(
    equipment.items.filter(({ type }) => type === "armor").map(({ id }) => id),
  );
  // O valor atual entra mesmo que não esteja listado, para o campo não ficar
  // com um valor sem opção correspondente.
  const available = (isShield: boolean, currentId: string) =>
    armors.filter(
      (armor) =>
        (armor.category === "shield") === isShield &&
        (listedIds.has(armor.id) || armor.id === currentId),
    );

  const armorMaterials = toMaterialOptions(
    armors.find(
      ({ id, category }) => category !== "shield" && id === equipment.armorId,
    ),
  );
  const shieldMaterials = toMaterialOptions(
    armors.find(
      ({ id, category }) => category === "shield" && id === equipment.shieldId,
    ),
  );
  const armorPiece = armors.find(
    ({ id, category }) => category !== "shield" && id === equipment.armorId,
  );
  const shieldPiece = armors.find(
    ({ id, category }) => category === "shield" && id === equipment.shieldId,
  );
  const armorEnchantKind = getEnchantableKind("armor", armorPiece);
  const shieldEnchantKind = getEnchantableKind("armor", shieldPiece);

  return (
    <InventoryGrid>
      <PowerChoiceList
        label="Armadura vestida"
        name="Armadura vestida"
        compact
        emptyLabel="Nenhuma"
        options={toGearOptions(available(false, equipment.armorId))}
        selected={equipment.armorId}
        errorId="equipped-armor-error"
        error={armorError}
        onChange={(value) =>
          onChange({
            armorId: value,
            armorMaterialId: "",
            armorEnchantmentIds: [],
          })
        }
      />
      {armorMaterials.length > 0 && (
        <PowerChoiceList
          label="Material da armadura"
          name="Material da armadura"
          compact
          emptyLabel="Sem material especial"
          options={armorMaterials}
          selected={equipment.armorMaterialId || ""}
          onChange={(value) => onChange({ armorMaterialId: value })}
        />
      )}
      {armorEnchantKind && (
        <EnchantmentPicker
          kind={armorEnchantKind}
          itemName={armorPiece!.name}
          selectedIds={equipment.armorEnchantmentIds || []}
          onChange={(ids) => onChange({ armorEnchantmentIds: ids })}
        />
      )}
      <PowerChoiceList
        label="Escudo equipado"
        name="Escudo equipado"
        compact
        emptyLabel="Nenhum"
        options={toGearOptions(available(true, equipment.shieldId))}
        selected={equipment.shieldId}
        errorId="equipped-shield-error"
        error={shieldError}
        onChange={(value) =>
          onChange({
            shieldId: value,
            shieldMaterialId: "",
            shieldEnchantmentIds: [],
          })
        }
      />
      {shieldMaterials.length > 0 && (
        <PowerChoiceList
          label="Material do escudo"
          name="Material do escudo"
          compact
          emptyLabel="Sem material especial"
          options={shieldMaterials}
          selected={equipment.shieldMaterialId || ""}
          onChange={(value) => onChange({ shieldMaterialId: value })}
        />
      )}
      {shieldEnchantKind && (
        <EnchantmentPicker
          kind={shieldEnchantKind}
          itemName={shieldPiece!.name}
          selectedIds={equipment.shieldEnchantmentIds || []}
          onChange={(ids) => onChange({ shieldEnchantmentIds: ids })}
        />
      )}
    </InventoryGrid>
  );
}

export default EquippedGear;

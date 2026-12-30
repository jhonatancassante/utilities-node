import { useId, type ComponentProps } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import FieldError from "@/components/FieldError";
import EnchantmentPicker from "@/features/character-sheet/components/EnchantmentPicker";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";

import type { EquipmentEntry } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type { EnchantableKind } from "@/features/character-sheet/lib/rules/enchantments.ts";
import type { getItemUseSlot } from "@/features/character-sheet/lib/rules/equipment-use.ts";

import styles from "./index.module.css";

type InventoryRowProps = {
  item: EquipmentEntry;
  index: number;
  // Só um item personalizado antigo fica sem nome (e ele não aceita encantos).
  name?: string;
  effectText?: string;
  useSlot: ReturnType<typeof getItemUseSlot>;
  onInUseChange: (inUse: boolean) => void;
  handsError?: string;
  materialOptions?: ComponentProps<typeof PowerChoiceList>["options"];
  materialEffectText?: string;
  onMaterialChange: (materialId: string) => void;
  enchantmentKind?: EnchantableKind | null;
  onEnchantmentsChange: (enchantmentIds: string[]) => void;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

function InventoryRow({
  item,
  index,
  name,
  effectText,
  useSlot,
  onInUseChange,
  handsError,
  materialOptions = [],
  materialEffectText,
  onMaterialChange,
  enchantmentKind = null,
  onEnchantmentsChange,
  onQuantityChange,
  onRemove,
}: InventoryRowProps) {
  const handsErrorId = useId();
  const showsHandsError =
    Boolean(handsError) && item.inUse && useSlot?.slot === "held";

  return (
    <li key={item.type + ":" + item.id + ":" + index}>
      <div className={styles.itemDetails}>
        <strong>{name}</strong>
        {item.description && <small>{item.description}</small>}
        {item.value !== undefined && <small>Valor: T$ {item.value}</small>}
        {item.apparentValue !== undefined && (
          <small>
            Valor aparente: T$ {item.apparentValue}; valor real: T${" "}
            {item.actualValue}.
          </small>
        )}
        {effectText && <small>{effectText}</small>}
        {useSlot && (
          <label className={styles.inUse}>
            <input
              type="checkbox"
              checked={Boolean(item.inUse)}
              aria-invalid={showsHandsError || undefined}
              aria-describedby={showsHandsError ? handsErrorId : undefined}
              onChange={(event) => onInUseChange(event.target.checked)}
            />
            <span>
              {useSlot.slot === "worn"
                ? "Vestido (conta no limite de 4 itens)"
                : `Empunhado (${useSlot.hands} mão${useSlot.hands > 1 ? "s" : ""})`}
            </span>
          </label>
        )}
        {showsHandsError && (
          <FieldError id={handsErrorId}>{handsError}</FieldError>
        )}
        {materialOptions.length > 0 && (
          <PowerChoiceList
            name={`Material especial de ${name}`}
            compact
            emptyLabel="Sem material especial"
            options={materialOptions}
            selected={item.materialId || ""}
            onChange={onMaterialChange}
          />
        )}
        {materialEffectText && <small>{materialEffectText}</small>}
        {enchantmentKind && (
          <details className={styles.enchantments}>
            <summary>
              Encantos
              {item.enchantmentIds?.length
                ? ` (${item.enchantmentIds.length})`
                : ""}
            </summary>
            <EnchantmentPicker
              kind={enchantmentKind}
              itemName={name!}
              selectedIds={item.enchantmentIds || []}
              onChange={onEnchantmentsChange}
            />
          </details>
        )}
      </div>
      <label>
        <span className={styles.srOnly}>Quantidade de {name}</span>
        <input
          type="number"
          min="1"
          step="1"
          value={item.quantity}
          disabled={item.source === "starting-equipment"}
          onChange={(event) => {
            const quantity = Number(event.target.value);
            onQuantityChange(quantity);
          }}
        />
      </label>
      <Button
        variant="destructive"
        aria-label={`Remover ${name}`}
        onClick={onRemove}
      >
        <Trash2 />
        <span className="max-sm:sr-only">Remover</span>
      </Button>
    </li>
  );
}

export default InventoryRow;

import { useId, type ComponentProps } from "react";
import { ChevronDownIcon, Trash2Icon } from "lucide-react";

import Hint from "@/components/Hint";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import EnchantmentPicker from "@/features/character-sheet/components/EnchantmentPicker";
import InlineCheckbox from "@/features/character-sheet/components/InlineCheckbox";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import { SheetHelper } from "@/features/character-sheet/components/SheetSection";
import type { EquipmentEntry } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type { EnchantableKind } from "@/features/character-sheet/lib/rules/enchantments.ts";
import type { getItemUseSlot } from "@/features/character-sheet/lib/rules/equipment-use.ts";
import {
  describeEquipmentEntry,
  spacesLabel,
} from "@/features/character-sheet/lib/sheet-view.ts";

type InventoryRowProps = {
  item: EquipmentEntry;
  // Armadura ou escudo que a pessoa está vestindo.
  equipped: boolean;
  quantityLocked?: boolean;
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
  equipped,
  quantityLocked = false,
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

  const { details, spaces } = describeEquipmentEntry(item);
  const badges = item.type === "custom" ? [spacesLabel(spaces)] : details;

  return (
    <Item role="listitem" variant="outline" size="sm">
      <ItemContent className="min-w-0">
        <ItemTitle className="line-clamp-none wrap-anywhere">{name}</ItemTitle>
        <div className="flex flex-wrap gap-1.5 empty:hidden">
          {equipped && <Badge>Em uso</Badge>}
          {badges.filter(Boolean).map((badge) => (
            <Badge key={badge} variant="secondary">
              {badge}
            </Badge>
          ))}
        </div>
        {[
          item.description,
          item.value !== undefined && `Valor: T$ ${item.value}`,
          item.apparentValue !== undefined &&
            `Valor aparente: T$ ${item.apparentValue}; valor real: T$ ${item.actualValue}.`,
          effectText,
        ]
          .filter(Boolean)
          .map((text, position) => (
            <ItemDescription key={position} className="line-clamp-none">
              {text}
            </ItemDescription>
          ))}
      </ItemContent>
      <ItemActions className="self-start">
        <Input
          type="number"
          min="1"
          step="1"
          className="w-16"
          aria-label={`Quantidade de ${name}`}
          value={item.quantity}
          disabled={quantityLocked}
          onChange={(event) => onQuantityChange(Number(event.target.value))}
        />
        <Hint label="Remover">
          <Button
            variant="destructive"
            size="icon"
            aria-label={`Remover ${name}`}
            data-remove=""
            onClick={onRemove}
          >
            <Trash2Icon />
          </Button>
        </Hint>
      </ItemActions>
      <div className="flex basis-full flex-col gap-2 empty:hidden">
        {useSlot && (
          <InlineCheckbox
            checked={Boolean(item.inUse)}
            aria-invalid={showsHandsError || undefined}
            aria-describedby={showsHandsError ? handsErrorId : undefined}
            onChange={onInUseChange}
          >
            {useSlot.slot === "worn"
              ? "Vestido (conta no limite de 4 itens)"
              : `Empunhado (${useSlot.hands} mão${useSlot.hands > 1 ? "s" : ""})`}
          </InlineCheckbox>
        )}
        {showsHandsError && (
          <FieldError id={handsErrorId}>{handsError}</FieldError>
        )}
        {materialOptions.length > 0 && (
          <PowerChoiceList
            name={`Material especial de ${name}`}
            emptyLabel="Sem material especial"
            options={materialOptions}
            selected={item.materialId || ""}
            onChange={onMaterialChange}
          />
        )}
        {materialEffectText && <SheetHelper>{materialEffectText}</SheetHelper>}
        {enchantmentKind && (
          <Collapsible className="flex flex-col gap-2">
            <CollapsibleTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  className="group self-start"
                />
              }
            >
              <ChevronDownIcon className="transition-transform group-data-panel-open:rotate-180" />
              Encantos
              {item.enchantmentIds?.length
                ? ` (${item.enchantmentIds.length})`
                : ""}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <EnchantmentPicker
                kind={enchantmentKind}
                itemName={name!}
                selectedIds={item.enchantmentIds || []}
                onChange={onEnchantmentsChange}
              />
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>
    </Item>
  );
}

export default InventoryRow;

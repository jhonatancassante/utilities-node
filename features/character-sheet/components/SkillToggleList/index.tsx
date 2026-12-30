import type { ComponentProps } from "react";

import CraftPicker from "@/features/character-sheet/components/CraftPicker";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  getCraftErrorIndex,
  toCraftList,
} from "@/features/character-sheet/lib/rules/craft.ts";

type SkillToggleListProps = Omit<ComponentProps<typeof ToggleList>, "craft"> & {
  character: CharacterCreation;
  // Lista do rascunho em que as perícias são gravadas.
  source: Parameters<CharacterCreation["actions"]["changeArray"]>[0];
  allowedCraftIds?: string[];
  multipleCrafts?: boolean;
};

// Lista de perícias com o botão "?" de usos e o Ofício em múltiplas escolhas:
// ao ativar "Ofício" aparece a lista de especializações e, depois de escolher,
// um novo interruptor "Ofício" para treinar outro.
function SkillToggleList({
  character,
  source,
  allowedCraftIds,
  multipleCrafts = true,
  ...listProps
}: SkillToggleListProps) {
  const { draft, actions, getFieldErrors } = character;
  const originCraft = Boolean(allowedCraftIds);
  const values = originCraft
    ? [draft.originSpecialSelections.craftSpecialization || ""]
    : toCraftList(draft.skillSpecializations[source]);
  const count = listProps.selected.filter((id) => id === "craft").length;

  function writeValues(next: string[]) {
    if (originCraft) {
      actions.setNested(
        "originSpecialSelections",
        "craftSpecialization",
        next[0] || "",
      );
      return;
    }

    actions.setNested("skillSpecializations", source, next);
  }

  const craft = {
    values,
    multiple: multipleCrafts && !originCraft,
    onAdd: () => actions.changeArray(source, "craft", "add"),
    onRemove: (index: number) => {
      actions.changeArray(source, "craft", "remove");
      writeValues(values.filter((_, i) => i !== index));
    },
    renderPicker: (index: number) => (
      <CraftPicker
        character={character}
        allowedIds={allowedCraftIds}
        label={count > 1 ? `Especialização de Ofício ${index + 1}` : undefined}
        value={values[index] || ""}
        onChange={(id) => {
          const next = Array.from({ length: count }, (_, i) => values[i] || "");

          next[index] = id;
          writeValues(next);
        }}
        error={
          index === getCraftErrorIndex(values, count)
            ? getFieldErrors("craft-" + source)[0]
            : ""
        }
        errorId={"craft-" + source + "-error"}
      />
    ),
  };

  return <ToggleList skillInfo craft={craft} {...listProps} />;
}

export default SkillToggleList;

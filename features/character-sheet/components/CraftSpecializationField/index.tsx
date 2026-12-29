import CraftPicker from "@/features/character-sheet/components/CraftPicker";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  getCraftErrorIndex,
  toCraftList,
} from "@/features/character-sheet/lib/rules/craft.ts";

type CraftSpecializationFieldProps = {
  character: CharacterCreation;
  source: string;
  selected: readonly (string | undefined)[];
  allowedOptions?: string[];
};

// Especialização de Ofício para fontes que não usam interruptores (perícias
// fixas, escolhas únicas). Mostra um seletor por treinamento em Ofício.
function CraftSpecializationField({
  character,
  source,
  selected,
  allowedOptions = [],
}: CraftSpecializationFieldProps) {
  const { draft, actions, getFieldErrors } = character;
  const count = selected.filter((id) => id === "craft").length;

  if (count === 0) {
    return null;
  }

  const error = getFieldErrors("craft-" + source)[0];

  if (allowedOptions.length > 0) {
    return (
      <CraftPicker
        character={character}
        allowedIds={allowedOptions}
        value={draft.originSpecialSelections.craftSpecialization || ""}
        onChange={(id) =>
          actions.setNested(
            "originSpecialSelections",
            "craftSpecialization",
            id,
          )
        }
        error={error}
        errorId="origin-craft-error"
      />
    );
  }

  const values = toCraftList(draft.skillSpecializations[source]);

  return Array.from({ length: count }, (_, index) => (
    <CraftPicker
      key={index}
      character={character}
      label={count > 1 ? `Especialização de Ofício ${index + 1}` : undefined}
      value={values[index] || ""}
      onChange={(id) => {
        const next = Array.from({ length: count }, (_, i) => values[i] || "");

        next[index] = id;
        actions.setNested("skillSpecializations", source, next);
      }}
      error={index === getCraftErrorIndex(values, count) ? error : undefined}
      errorId={"craft-" + source + "-error"}
    />
  ));
}

export default CraftSpecializationField;

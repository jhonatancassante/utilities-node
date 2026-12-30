import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  CRAFT_OPTIONS,
  normalizeCraftSpecialization,
} from "@/features/character-sheet/lib/rules/craft.ts";

type CraftPickerProps = {
  character: CharacterCreation;
  value: string;
  onChange: (id: string) => void;
  label?: string;
  allowedIds?: string[];
  blockUsed?: boolean;
  error?: string;
  errorId?: string;
};

// Lista suspensa pesquisável de Ofícios. Aceita ofícios criados na hora e
// bloqueia os que o personagem já escolheu em outro treinamento.
function CraftPicker({
  character,
  value,
  onChange,
  label = "Especialização de Ofício",
  allowedIds,
  blockUsed = true,
  error,
  errorId,
}: CraftPickerProps) {
  const used = (character.view.craftSpecializationValues || []).map(
    normalizeCraftSpecialization,
  );
  const own = value ? normalizeCraftSpecialization(value) : "";
  const options = (
    allowedIds
      ? CRAFT_OPTIONS.filter(({ id }) => allowedIds.includes(id))
      : CRAFT_OPTIONS
  ).map((option) => ({
    ...option,
    disabled: blockUsed && used.includes(option.id) && own !== option.id,
  }));

  return (
    <PowerChoiceList
      label={label}
      name={label}
      options={options}
      selected={value && !allowedIds ? own || value : value}
      onChange={onChange}
      allowEmpty={false}
      allowCustom={!allowedIds}
      emptyLabel={allowedIds ? "Selecione" : "Buscar ou criar ofício…"}
      searchPlaceholder="Buscar ou criar ofício…"
      error={error}
      errorId={errorId}
    />
  );
}

export default CraftPicker;

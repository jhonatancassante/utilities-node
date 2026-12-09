import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import {
  CRAFT_OPTIONS,
  normalizeCraftSpecialization,
} from "@/features/character-sheet/lib/rules/craft.js";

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
}) {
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

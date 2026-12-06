import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import { getCraftSpecializationLabel } from "@/features/character-sheet/lib/labels.js";

function CraftSpecializationField({
  character,
  source,
  selected,
  allowedOptions = [],
}) {
  const { draft, actions, getFieldErrors } = character;
  if (!selected.includes("craft")) {
    return null;
  }

  if (allowedOptions.length > 0) {
    return (
      <SelectField
        label="Especialização de Ofício"
        errorId="origin-craft-error"
        error={getFieldErrors("treinamento em ofício")[0]}
        value={draft.originSpecialSelections.craftSpecialization || ""}
        onChange={(event) =>
          actions.setNested(
            "originSpecialSelections",
            "craftSpecialization",
            event.target.value,
          )
        }
      >
        <option value="">Selecione</option>
        {allowedOptions.map((specialization) => (
          <option value={specialization} key={specialization}>
            {getCraftSpecializationLabel(specialization)}
          </option>
        ))}
      </SelectField>
    );
  }

  return (
    <TextField
      label="Especialização de Ofício"
      errorId={"craft-" + source + "-error"}
      error={getFieldErrors("treinamento em ofício")[0]}
      value={draft.skillSpecializations[source] || ""}
      onChange={(event) =>
        actions.setNested("skillSpecializations", source, event.target.value)
      }
      placeholder="Ex.: Armeiro, alquimista, mineiro..."
      maxLength={60}
    />
  );
}

export default CraftSpecializationField;

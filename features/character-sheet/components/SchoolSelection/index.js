import CheckboxField from "@/components/CheckboxField";
import FieldGroup from "@/components/FieldGroup";
import {} from "@/features/character-sheet/lib/labels.js";
import {} from "@/features/character-sheet/lib/power-options.js";
import {} from "@/features/character-sheet/lib/rules/choices.js";
import {} from "@/features/character-sheet/lib/rules/constants.js";
import {} from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import {} from "@/features/character-sheet/lib/rules/progression-selections.js";
import {} from "@/features/character-sheet/lib/rules/progression-validation.js";

import { spellSchoolOptions } from "@/features/character-sheet/lib/progression-options.js";

function SchoolSelection({ classId, selectedSchools, onChange }) {
  return (
    <FieldGroup
      variant="boxed"
      legend={<>Escolas de magia ({selectedSchools.length}/3)</>}
    >
      {spellSchoolOptions.map(([schoolId, label]) => (
        <CheckboxField
          variant="inline"
          key={schoolId}
          checked={selectedSchools.includes(schoolId)}
          disabled={
            !selectedSchools.includes(schoolId) && selectedSchools.length >= 3
          }
          onChange={(event) =>
            onChange(classId, schoolId, event.target.checked)
          }
        >
          {label}
        </CheckboxField>
      ))}
    </FieldGroup>
  );
}

export default SchoolSelection;

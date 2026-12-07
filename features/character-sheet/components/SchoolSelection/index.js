import CheckboxField from "@/components/CheckboxField";
import FieldGroup from "@/components/FieldGroup";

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

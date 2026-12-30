import CheckboxField from "@/components/CheckboxField";
import FieldGroup from "@/components/FieldGroup";

import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { spellSchoolOptions } from "@/features/character-sheet/lib/progression-options.ts";

type SchoolSelectionProps = {
  classId: string;
  selectedSchools: string[];
  onChange: CharacterProgressionState["updateSelectedSchools"];
};

function SchoolSelection({
  classId,
  selectedSchools,
  onChange,
}: SchoolSelectionProps) {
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

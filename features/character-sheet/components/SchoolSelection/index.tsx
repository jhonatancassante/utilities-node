import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import { FieldLegend, FieldSet } from "@/components/ui/field";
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
    <FieldSet className="gap-0">
      <FieldLegend variant="label">
        Escolas de magia ({selectedSchools.length}/3)
      </FieldLegend>
      <div className="grid gap-2 sm:grid-cols-2">
        {spellSchoolOptions.map(([schoolId, label]) => {
          const selected = selectedSchools.includes(schoolId);

          return (
            <CheckboxField
              key={schoolId}
              checked={selected}
              disabled={!selected && selectedSchools.length >= 3}
              onChange={(checked) => onChange(classId, schoolId, checked)}
            >
              {label}
            </CheckboxField>
          );
        })}
      </div>
    </FieldSet>
  );
}

export default SchoolSelection;

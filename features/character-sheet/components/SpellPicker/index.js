import SelectField from "@/components/SelectField";
import StatusMessage from "@/components/StatusMessage";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import {
  getSpellSource,
  spellsByName as spells,
} from "@/features/character-sheet/lib/spell-options.js";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import { getSpellChoicesForClass } from "@/features/character-sheet/lib/rules/progression-selections.js";
import {
  isSpellAllowedForDeity,
  getSpellcastingProgress,
} from "@/features/character-sheet/lib/rules/spellcasting.js";

import SchoolSelection from "@/features/character-sheet/components/SchoolSelection";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

function SpellPicker({ progress }) {
  const {
    knownSpellsByClass,
    selectedSchoolsByClass,
    updateSpellSelection,
    updateSelectedSchools,
    spellcastingClasses,
    levels,
    classChoices,
    deityId,
  } = progress;

  return (
    <>
      {spellcastingClasses.length > 0 && (
        <div className={styles.spellSection}>
          <h3>Magias dos níveis seguintes</h3>
          <ProgressionNote>
            As magias iniciais são escolhidas na criação da ficha. Aqui aparecem
            somente as novas escolhas liberadas pela evolução.
          </ProgressionNote>
          {spellcastingClasses.map(([classId, classLevel]) => {
            const classPath =
              classChoices[classId]?.magicPath || classChoices[classId]?.path;
            const spellChoices = getSpellChoicesForClass(
              classId,
              levels,
              classChoices,
            );
            const classStartIndex = levels.findIndex(
              (entry) => entry.classId === classId,
            );
            const classStartedDuringProgression = classStartIndex > 0;
            const initialSpellChoices = getSpellChoicesForClass(
              classId,
              levels.slice(0, classStartIndex + 1),
              classChoices,
            );
            let spellProgress = null;
            let initialSpellProgress = null;
            let spellProgressError = "";
            const selectedSchools = selectedSchoolsByClass[classId] || [];

            try {
              spellProgress = getSpellcastingProgress({
                classId,
                classLevel,
                classPath,
                selectedSchools,
              });
              spellProgress.knownSpells += spellChoices.additionalKnownSpells;
              initialSpellProgress = getSpellcastingProgress({
                classId,
                classLevel: 1,
                classPath,
                selectedSchools,
              });
              initialSpellProgress.knownSpells +=
                initialSpellChoices.additionalKnownSpells;
            } catch (error) {
              spellProgressError = error.message;
            }

            if (!spellProgress || !initialSpellProgress) {
              return (
                <div className={styles.spellClass} key={classId}>
                  <h4>{classes[classId].name}</h4>
                  <ProgressionNote>
                    {classId === "arcanist"
                      ? "Defina o caminho do Arcanista na criação inicial."
                      : classStartedDuringProgression
                        ? "Escolha três escolas para esta nova classe."
                        : "Defina as escolas e as magias iniciais na criação da ficha."}
                  </ProgressionNote>
                  {classStartedDuringProgression &&
                    ["bard", "druid"].includes(classId) && (
                      <SchoolSelection
                        classId={classId}
                        selectedSchools={selectedSchools}
                        onChange={updateSelectedSchools}
                      />
                    )}
                  {spellProgressError && (
                    <StatusMessage type="inline-error">
                      {spellProgressError}
                    </StatusMessage>
                  )}
                </div>
              );
            }

            const options = spells.filter(
              (spell) =>
                isSpellAllowedForDeity(spell.id, deityId) &&
                spell.type === spellProgress.type &&
                spell.circle <= spellProgress.maximumCircle &&
                (!selectedSchools.length ||
                  selectedSchools.includes(spell.school)),
            );
            const knownSelections = knownSpellsByClass[classId] || [];
            const allKnownSelections = [
              ...knownSelections.filter(Boolean),
              ...spellChoices.fixedSpellIds,
              ...spellChoices.selectedSpellIds,
            ];
            const initialManualSpellCount = classStartedDuringProgression
              ? 0
              : Math.max(
                  0,
                  initialSpellProgress.knownSpells -
                    initialSpellChoices.fixedSpellIds.length -
                    initialSpellChoices.selectedSpellIds.length,
                );
            const currentManualSpellCount = Math.max(
              0,
              spellProgress.knownSpells -
                spellChoices.fixedSpellIds.length -
                spellChoices.selectedSpellIds.length,
            );
            const additionalManualSpellCount = Math.max(
              0,
              currentManualSpellCount - initialManualSpellCount,
            );
            return (
              <div className={styles.spellClass} key={classId}>
                <h4>
                  {classes[classId].name} — {classLevel}º nível de classe
                </h4>
                <ProgressionNote>
                  {additionalManualSpellCount} nova(s) magia(s) conhecida(s)
                </ProgressionNote>
                {classStartedDuringProgression &&
                  ["bard", "druid"].includes(classId) && (
                    <SchoolSelection
                      classId={classId}
                      selectedSchools={selectedSchools}
                      onChange={updateSelectedSchools}
                    />
                  )}
                {additionalManualSpellCount > 0 && (
                  <div className={styles.spellGrid}>
                    {Array.from(
                      { length: additionalManualSpellCount },
                      (_, index) => {
                        const selectionIndex = initialManualSpellCount + index;
                        const selectedSpell =
                          knownSelections[selectionIndex] || "";
                        return (
                          <SelectField
                            label={
                              <>
                                Nova magia conhecida {index + 1}
                                <SourceBadge
                                  source={getSpellSource(selectedSpell)}
                                />
                              </>
                            }
                            error={
                              selectedSpell
                                ? ""
                                : "Escolha uma magia para este nível."
                            }
                            key={selectionIndex}
                            compact
                            value={selectedSpell}
                            onChange={(event) =>
                              updateSpellSelection(
                                "knownSpellsByClass",
                                classId,
                                selectionIndex,
                                event.target.value,
                              )
                            }
                          >
                            <option value="">Selecione uma magia</option>
                            {options.map((spell) => (
                              <option
                                key={`${spell.type}-${spell.id}`}
                                value={spell.id}
                                disabled={
                                  allKnownSelections.includes(spell.id) &&
                                  selectedSpell !== spell.id
                                }
                              >
                                {spell.name} ({spell.circle}º círculo)
                              </option>
                            ))}
                          </SelectField>
                        );
                      },
                    )}
                  </div>
                )}
                {additionalManualSpellCount === 0 && (
                  <ProgressionNote>
                    Nenhuma nova escolha de magia neste nível de classe.
                  </ProgressionNote>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export default SpellPicker;

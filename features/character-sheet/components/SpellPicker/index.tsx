import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ErrorAlert from "@/components/ErrorAlert";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { spellcastingRules } from "@/features/character-sheet/lib/rules/data/spellcasting.ts";
import {
  spellsByName as spells,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.ts";
import {
  getBloodlineAllowedSpellIds,
  getSpellChoicesForClass,
} from "@/features/character-sheet/lib/rules/progression-selections.ts";
import {
  isSpellAllowedForDeity,
  getSpellcastingProgress,
} from "@/features/character-sheet/lib/rules/spellcasting.ts";

import SchoolSelection from "@/features/character-sheet/components/SchoolSelection";
import {
  SheetFieldGrid,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";

type SpellcastingProgress = ReturnType<typeof getSpellcastingProgress>;

function SpellPicker({ progress }: { progress: CharacterProgressionState }) {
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
        <SheetSubSection>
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
            const bloodlineAllowedIds = getBloodlineAllowedSpellIds(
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
            let spellProgress: SpellcastingProgress | null = null;
            let initialSpellProgress: SpellcastingProgress | null = null;
            let spellProgressError = "";
            const selectedSchools = selectedSchoolsByClass[classId] || [];
            const spellRules = spellcastingRules[classId];
            // Algumas variantes têm as escolas fixas pela classe.
            const choosesSchools =
              !!spellRules?.allowedSchools && !spellRules.fixedSchools;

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
              spellProgressError = (error as Error).message;
            }

            if (!spellProgress || !initialSpellProgress) {
              return (
                <div
                  className="flex flex-col gap-3 rounded-lg border p-3"
                  key={classId}
                >
                  <h4 className="text-sm font-semibold">
                    {classes[classId]!.name}
                  </h4>
                  <ProgressionNote>
                    {classId === "arcanist"
                      ? "Defina o caminho do Arcanista na criação inicial."
                      : classStartedDuringProgression
                        ? "Escolha três escolas para esta nova classe."
                        : "Defina as escolas e as magias iniciais na criação da ficha."}
                  </ProgressionNote>
                  {classStartedDuringProgression && choosesSchools && (
                    <SchoolSelection
                      classId={classId}
                      selectedSchools={selectedSchools}
                      onChange={updateSelectedSchools}
                    />
                  )}
                  {spellProgressError && (
                    <ErrorAlert>{spellProgressError}</ErrorAlert>
                  )}
                </div>
              );
            }

            const options = spells.filter(
              (spell) =>
                isSpellAllowedForDeity(spell.id, deityId) &&
                (spell.type === spellProgress.type ||
                  (classId === "arcanist" &&
                    bloodlineAllowedIds.includes(spell.id))) &&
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
              <div
                className="flex flex-col gap-3 rounded-lg border p-3"
                key={classId}
              >
                <h4 className="text-sm font-semibold">
                  {classes[classId]!.name} — {classLevel}º nível de classe
                </h4>
                <ProgressionNote>
                  {additionalManualSpellCount} nova(s) magia(s) conhecida(s)
                </ProgressionNote>
                {classStartedDuringProgression && choosesSchools && (
                  <SchoolSelection
                    classId={classId}
                    selectedSchools={selectedSchools}
                    onChange={updateSelectedSchools}
                  />
                )}
                {additionalManualSpellCount > 0 && (
                  <SheetFieldGrid>
                    {Array.from(
                      { length: additionalManualSpellCount },
                      (_, index) => {
                        const selectionIndex = initialManualSpellCount + index;
                        const selectedSpell =
                          knownSelections[selectionIndex] || "";
                        return (
                          <PowerChoiceList
                            label={<>Nova magia conhecida {index + 1}</>}
                            name={`Nova magia conhecida ${index + 1}`}
                            key={selectionIndex}
                            allowEmpty={false}
                            emptyLabel="Selecione uma magia"
                            error={
                              selectedSpell
                                ? ""
                                : "Escolha uma magia para este nível."
                            }
                            options={toSpellChoiceOptions(
                              options,
                              (spell) =>
                                allKnownSelections.includes(spell.id) &&
                                selectedSpell !== spell.id,
                            )}
                            selected={selectedSpell}
                            onChange={(value) =>
                              updateSpellSelection(
                                "knownSpellsByClass",
                                classId,
                                selectionIndex,
                                value,
                              )
                            }
                          />
                        );
                      },
                    )}
                  </SheetFieldGrid>
                )}
                {additionalManualSpellCount === 0 && (
                  <ProgressionNote>
                    Nenhuma nova escolha de magia neste nível de classe.
                  </ProgressionNote>
                )}
              </div>
            );
          })}
        </SheetSubSection>
      )}
    </>
  );
}

export default SpellPicker;

import { LockIcon } from "lucide-react";

import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import { Button } from "@/components/ui/button";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { hasMutuallyExclusiveSelections } from "@/features/character-sheet/lib/rules/choices.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";

import { SheetSubSection } from "@/features/character-sheet/components/SheetSection";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";

function DevotionNotices({
  progress,
  onEditDeity,
}: {
  progress: CharacterProgressionState;
  onEditDeity: () => void;
}) {
  const {
    draft,
    onDeityPowersChange,
    onDevotionRestrictionChange,
    deityPowers,
    deity,
    classLevels,
    missingDevotionClasses,
    deityEligibility,
    incompatibleDeityClasses,
    additionalDeityPowerRequired,
    selectedDeity,
    deityPowerCount,
    deityPowerOptions,
  } = progress;

  return (
    <>
      {missingDevotionClasses.length > 0 && (
        <SheetSubSection>
          <h3>Devoção pendente</h3>
          <ProgressionNote>
            {missingDevotionClasses
              .map((classId) => classes[classId]!.name)
              .join(", ")}{" "}
            exige(m) uma escolha de devoção. Faça essa escolha no campo Devoção
            da criação inicial para manter uma única devoção na ficha.
          </ProgressionNote>
          <Button className="self-start" onClick={onEditDeity}>
            Ir para devoção na criação
          </Button>
        </SheetSubSection>
      )}

      {deity && !deityEligibility.eligible && (
        <SheetSubSection>
          <h3>Devoção incompatível com a multiclasse</h3>
          <ProgressionNote>
            {deityEligibility.reason}
            {incompatibleDeityClasses.length > 0 &&
              ` Classes mais restritas: ${incompatibleDeityClasses
                .map((classId) => classes[classId]!.name)
                .join(", ")}.`}{" "}
            Ajuste a devoção no campo da criação inicial.
          </ProgressionNote>
          <Button className="self-start" onClick={onEditDeity}>
            Ajustar devoção na criação
          </Button>
        </SheetSubSection>
      )}

      {selectedDeity?.restrictions?.clericMustHaveGivenBirth &&
        classLevels.cleric && (
          <CheckboxField
            checked={Boolean(draft.lenaClericHasGivenBirth)}
            onChange={(checked) =>
              onDevotionRestrictionChange?.("lenaClericHasGivenBirth", checked)
            }
          >
            A clériga já deu à luz ao menos uma vez
          </CheckboxField>
        )}

      {additionalDeityPowerRequired && selectedDeity && (
        <SheetSubSection>
          <h3>Poder concedido da multiclasse</h3>
          <ProgressionNote>
            A habilidade Abençoado do Paladino, assim como a entrada em Clérigo,
            Druida ou Frade, exige dois poderes concedidos. Selecione aqui o
            poder adicional da mesma divindade escolhida na criação.
          </ProgressionNote>
          <strong>
            Poderes concedidos ({deityPowers.length}/{deityPowerCount})
          </strong>
          <div className="grid gap-2 sm:grid-cols-2">
            {deityPowerOptions.map((option) => {
              const selected = deityPowers.includes(option.id);
              const conflictsWithSelected = hasMutuallyExclusiveSelections(
                [option.id, ...deityPowers.filter((id) => id !== option.id)],
                Object.values(grantedPowers),
              );
              const disabled =
                (!option.eligible ||
                  conflictsWithSelected ||
                  deityPowers.length >= deityPowerCount) &&
                !selected;
              return (
                <CheckboxField
                  key={option.id}
                  checked={selected}
                  disabled={disabled}
                  onChange={(checked) =>
                    onDeityPowersChange(
                      checked
                        ? [...deityPowers, option.id]
                        : deityPowers.filter((id) => id !== option.id),
                    )
                  }
                  description={
                    !option.eligible &&
                    option.missing.length > 0 && (
                      <span className="flex items-start gap-1.5 font-medium text-foreground">
                        <LockIcon className="mt-0.5 size-3 shrink-0" />
                        {option.missing.join(", ")}
                      </span>
                    )
                  }
                >
                  {option.name}
                </CheckboxField>
              );
            })}
          </div>
        </SheetSubSection>
      )}
    </>
  );
}

export default DevotionNotices;

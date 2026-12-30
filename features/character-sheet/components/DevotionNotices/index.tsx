import { Button } from "@/components/ui/button";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { hasMutuallyExclusiveSelections } from "@/features/character-sheet/lib/rules/choices.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";

import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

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
        <div className={styles.devotionSection}>
          <h3>Devoção pendente</h3>
          <ProgressionNote>
            {missingDevotionClasses
              .map((classId) => classes[classId]!.name)
              .join(", ")}{" "}
            exige(m) uma escolha de devoção. Faça essa escolha no campo Devoção
            da criação inicial para manter uma única devoção na ficha.
          </ProgressionNote>
          <Button className={styles.alignStart} onClick={onEditDeity}>
            Ir para devoção na criação
          </Button>
        </div>
      )}

      {deity && !deityEligibility.eligible && (
        <div className={styles.devotionSection}>
          <h3>Devoção incompatível com a multiclasse</h3>
          <ProgressionNote>
            {deityEligibility.reason}
            {incompatibleDeityClasses.length > 0 &&
              ` Classes mais restritas: ${incompatibleDeityClasses
                .map((classId) => classes[classId]!.name)
                .join(", ")}.`}{" "}
            Ajuste a devoção no campo da criação inicial.
          </ProgressionNote>
          <Button className={styles.alignStart} onClick={onEditDeity}>
            Ajustar devoção na criação
          </Button>
        </div>
      )}

      {selectedDeity?.restrictions?.clericMustHaveGivenBirth &&
        classLevels.cleric && (
          <label className={styles.deityPowerOption}>
            <input
              type="checkbox"
              checked={Boolean(draft.lenaClericHasGivenBirth)}
              onChange={(event) =>
                onDevotionRestrictionChange?.(
                  "lenaClericHasGivenBirth",
                  event.target.checked,
                )
              }
            />
            <span>A clériga já deu à luz ao menos uma vez</span>
          </label>
        )}

      {additionalDeityPowerRequired && selectedDeity && (
        <div className={styles.devotionSection}>
          <h3>Poder concedido da multiclasse</h3>
          <ProgressionNote>
            A habilidade Abençoado do Paladino, assim como a entrada em Clérigo,
            Druida ou Frade, exige dois poderes concedidos. Selecione aqui o
            poder adicional da mesma divindade escolhida na criação.
          </ProgressionNote>
          <div className={styles.deityPowerList}>
            <strong>
              Poderes concedidos ({deityPowers.length}/{deityPowerCount})
            </strong>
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
                <label className={styles.deityPowerOption} key={option.id}>
                  <input
                    type="checkbox"
                    checked={selected}
                    disabled={disabled}
                    onChange={(event) =>
                      onDeityPowersChange(
                        event.target.checked
                          ? [...deityPowers, option.id]
                          : deityPowers.filter((id) => id !== option.id),
                      )
                    }
                  />
                  <span>
                    <strong>{option.name}</strong>
                    {!option.eligible && option.missing.length > 0 && (
                      <small>{option.missing.join(", ")}</small>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

export default DevotionNotices;

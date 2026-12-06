import Button from "@/components/Button";
import SelectField from "@/components/SelectField";
import {
  getPowerOptions,
  powerCatalogs,
} from "@/features/character-sheet/lib/power-options.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";

import ArcanistLevelChoices from "@/features/character-sheet/components/ArcanistLevelChoices";
import ClassLevelChoices from "@/features/character-sheet/components/ClassLevelChoices";
import LevelPowerFields from "@/features/character-sheet/components/LevelPowerFields";
import { classOptions } from "@/features/character-sheet/lib/progression-options.js";
import styles from "@/features/character-sheet/components/CharacterProgression/CharacterProgression.module.css";

function LevelCard({ progress, entry, index }) {
  const { getLevelContext, handleClassChange, setLevels } = progress;
  const context = getLevelContext(index);
  const { classId, classLevel } = context;
  const powerType = entry.power?.type || "";
  const powerOptions = powerType
    ? getPowerOptions({
        type: powerType,
        classId,
        character: context.character,
        selectedPowers: context.selectedPowers,
      })
    : [];
  const selectedPower =
    powerCatalogs[powerType]?.[classId]?.find?.(
      ({ id }) => id === entry.power?.id,
    ) ||
    powerCatalogs[powerType]?.[entry.power?.id] ||
    classPowers[classId]?.find(({ id }) => id === entry.power?.id);
  const level = {
    entry,
    index,
    context,
    classId,
    classLevel,
    powerType,
    powerOptions,
    selectedPower,
  };

  return (
    <article className={styles.levelCard} key={index}>
      <div className={styles.levelHeading}>
        <h3>{index + 1}º nível de personagem</h3>
        {index > 0 && (
          <span>
            {classLevel}º nível de {classes[classId]?.name}
          </span>
        )}
      </div>
      <SelectField
        label="Classe neste nível"
        compact
        value={entry.classId}
        disabled={index === 0}
        onChange={(event) => handleClassChange(index, event.target.value)}
      >
        {classOptions.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </SelectField>

      <LevelPowerFields progress={progress} level={level} />
      <ArcanistLevelChoices progress={progress} level={level} />
      <ClassLevelChoices progress={progress} level={level} />

      {index > 0 && (
        <Button
          className={styles.alignStart}
          variant="outline"
          onClick={() =>
            setLevels((current) =>
              current.filter((_, levelIndex) => levelIndex !== index),
            )
          }
        >
          Remover este nível e os posteriores
        </Button>
      )}
    </article>
  );
}

export default LevelCard;

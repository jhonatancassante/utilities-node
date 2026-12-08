import Button from "@/components/Button";
import {
  getPowerOptions,
  powerCatalogs,
} from "@/features/character-sheet/lib/power-options.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";

import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ArcanistLevelChoices from "@/features/character-sheet/components/ArcanistLevelChoices";
import ClassLevelChoices from "@/features/character-sheet/components/ClassLevelChoices";
import LevelPowerFields from "@/features/character-sheet/components/LevelPowerFields";
import { classOptions } from "@/features/character-sheet/lib/progression-options.js";
import styles from "./index.module.css";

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
      <PowerChoiceList
        label="Classe neste nível"
        name="Classe neste nível"
        compact
        allowEmpty={false}
        readOnly={index === 0}
        options={classOptions}
        selected={entry.classId}
        onChange={(value) => handleClassChange(index, value)}
      />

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

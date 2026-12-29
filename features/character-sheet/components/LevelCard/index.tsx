"use client";

import { useId, useState } from "react";

import Button from "@/components/Button";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { buildLevelModel } from "@/features/character-sheet/lib/level-model.ts";
import type { ProgressionLevel } from "@/features/character-sheet/lib/rules/progression.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";

import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ArcanistLevelChoices from "@/features/character-sheet/components/ArcanistLevelChoices";
import ClassLevelChoices from "@/features/character-sheet/components/ClassLevelChoices";
import LevelFeatures from "@/features/character-sheet/components/LevelFeatures";
import LevelPowerFields from "@/features/character-sheet/components/LevelPowerFields";
import { classOptions } from "@/features/character-sheet/lib/progression-options.ts";
import styles from "./index.module.css";

function LevelCard({
  progress,
  entry,
  index,
  defaultOpen = false,
}: {
  progress: CharacterProgressionState;
  entry: ProgressionLevel;
  index: number;
  defaultOpen?: boolean;
}) {
  const bodyId = useId();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { handleClassChange, setLevels } = progress;
  const level = buildLevelModel(progress, entry, index);
  const { classId, classLevel } = level;

  return (
    <article className={styles.levelCard} key={index}>
      <h3 className={styles.levelTitle}>
        <button
          type="button"
          className={styles.levelHeading}
          aria-expanded={isOpen}
          aria-controls={bodyId}
          onClick={() => setIsOpen((current) => !current)}
        >
          <span className={styles.levelName}>
            {index + 1}º nível de personagem
          </span>
          {index > 0 && (
            <span className={styles.levelClass}>
              {classLevel}º nível de {classes[classId]?.name}
            </span>
          )}
          <i
            className={`fas ${isOpen ? "fa-chevron-up" : "fa-chevron-down"}`}
            aria-hidden="true"
          ></i>
        </button>
      </h3>
      {isOpen && (
        <div id={bodyId} className={styles.levelBody}>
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

          <LevelFeatures
            progression={progress.progression}
            characterLevel={index + 1}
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
        </div>
      )}
    </article>
  );
}

export default LevelCard;

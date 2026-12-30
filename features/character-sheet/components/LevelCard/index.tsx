"use client";

import { ChevronDownIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
  const { handleClassChange, setLevels } = progress;
  const level = buildLevelModel(progress, entry, index);
  const { classId, classLevel } = level;

  return (
    <Collapsible
      defaultOpen={defaultOpen}
      render={<article className="rounded-lg border" />}
    >
      <h3>
        <CollapsibleTrigger
          render={
            <Button
              variant="ghost"
              className="group h-auto min-h-11 w-full flex-wrap justify-start gap-2 px-4 py-2 text-left whitespace-normal"
            />
          }
        >
          <span className="font-semibold">
            {index + 1}º nível de personagem
          </span>
          {index > 0 && (
            <Badge variant="secondary">
              {classLevel}º nível de {classes[classId]?.name}
            </Badge>
          )}
          <ChevronDownIcon className="ml-auto text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
        </CollapsibleTrigger>
      </h3>
      <CollapsibleContent className="flex flex-col gap-3 p-4 pt-2">
        <PowerChoiceList
          label="Classe neste nível"
          name="Classe neste nível"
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
            className="h-auto self-start whitespace-normal"
            variant="outline"
            onClick={() =>
              setLevels((current) =>
                current.filter((_, levelIndex) => levelIndex !== index),
              )
            }
          >
            Remover este nível
          </Button>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

export default LevelCard;

import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import SelectField from "@/components/SelectField";
import TextField from "@/features/character-sheet/components/TextField";
import { Input } from "@/components/ui/input";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import type { LevelModel } from "@/features/character-sheet/lib/level-model.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";

import {
  hunterTerrainOptions,
  skillOptions,
} from "@/features/character-sheet/lib/progression-options.ts";
import TrainerCompanionFields, {
  TrainerTrickSelect,
} from "@/features/character-sheet/components/TrainerCompanionFields";
import type { FeatureChoices } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import {
  collectTrainerBuild,
  getTrainerTrickSlots,
  isTrainerTrickLevel,
} from "@/features/character-sheet/lib/rules/trainer.ts";
import { trainerTrainingOptions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/trainer.ts";
import ProgressionNote, {
  ClassChoiceFields,
} from "@/features/character-sheet/components/ProgressionNote";

type LevelChoicesProps = {
  progress: CharacterProgressionState;
  level: LevelModel;
};

function TrainerLevelChoices({ progress, level }: LevelChoicesProps) {
  const { updateFeatureChoice, levels } = progress;
  const { entry, index, classLevel } = level;
  const choices: FeatureChoices = entry.featureChoices || {};
  // Amigos e Treino Especializado definidos até o nível anterior.
  const before = collectTrainerBuild(levels.slice(0, index));
  const training = classLevel === 5 ? choices.training : before.training;
  const companionCount = before.companions.length;
  const expected: number[] = [];
  if (isTrainerTrickLevel(classLevel)) {
    for (let companion = 0; companion < companionCount; companion += 1) {
      expected.push(companion);
    }
  }
  if (training === "intensive" && [5, 11].includes(classLevel)) {
    expected.push(0);
  }
  const grants = choices.trainerTricks || [];
  const setGrant = (
    position: number,
    companion: number,
    next: { id?: string; option?: string },
  ) => {
    const list = expected.map((value, slot) =>
      slot === position
        ? { companion, ...next }
        : grants[slot] || { companion: value },
    );
    updateFeatureChoice(index, "trainerTricks", list);
  };

  return (
    <ClassChoiceFields>
      {classLevel === 1 && index > 0 && (
        <>
          <strong>Melhor amigo</strong>
          <TrainerCompanionFields
            value={choices.companion || {}}
            trickCount={getTrainerTrickSlots(1)}
            onChange={(value) => updateFeatureChoice(index, "companion", value)}
          />
        </>
      )}
      {classLevel === 5 && (
        <>
          <strong>Treino Especializado</strong>
          <SelectField
            label="Treino Especializado"
            value={choices.training || ""}
            onChange={(event) =>
              updateFeatureChoice(index, "training", event.target.value)
            }
          >
            <option value="">Selecione o treino</option>
            {Object.values(trainerTrainingOptions).map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          {choices.training && (
            <ProgressionNote>
              {trainerTrainingOptions[choices.training]!.description}
            </ProgressionNote>
          )}
          {choices.training === "numbers" && (
            <TrainerCompanionFields
              title="Segundo melhor amigo"
              value={choices.secondCompanion || {}}
              trickCount={getTrainerTrickSlots(5)}
              onChange={(value) =>
                updateFeatureChoice(index, "secondCompanion", value)
              }
            />
          )}
        </>
      )}
      {expected.map((companion, position) => (
        <TrainerTrickSelect
          key={`${companion}-${position}`}
          label={`Novo truque (melhor amigo ${companion + 1})`}
          value={
            grants[position]
              ? { id: grants[position].id, option: grants[position].option }
              : {}
          }
          onChange={(next) => setGrant(position, companion, next)}
        />
      ))}
    </ClassChoiceFields>
  );
}

function ClassLevelChoices({ progress, level }: LevelChoicesProps) {
  const {
    updateLevel,
    updateFeatureChoice,
    updateNestedFeatureChoice,
    updatePrototypeItem,
    toggleSpecialistSkill,
  } = progress;
  const { entry, index, context, classId, classLevel } = level;

  return (
    <>
      {classId === "rogue" && classLevel === 1 && (
        <ClassChoiceFields>
          <strong>
            Especialista (
            {entry.featureChoices?.specialistSkillIds?.length || 0}/
            {Math.max(1, context.character.attributes.intelligence || 0)})
          </strong>
          <ProgressionNote>
            Escolha perícias treinadas. Ao usar Especialista, você poderá gastar
            1 PM para dobrar o bônus de treinamento.
          </ProgressionNote>
          <div className="grid gap-2 sm:grid-cols-2">
            {skillOptions
              .filter((skill) =>
                context.character.trainedSkills.includes(skill.id),
              )
              .map((skill) => {
                const selected = (
                  entry.featureChoices?.specialistSkillIds || []
                ).includes(skill.id);
                const limit = Math.max(
                  1,
                  context.character.attributes.intelligence || 0,
                );
                return (
                  <CheckboxField
                    key={skill.id}
                    checked={selected}
                    disabled={
                      !selected &&
                      (entry.featureChoices?.specialistSkillIds || []).length >=
                        limit
                    }
                    onChange={() => toggleSpecialistSkill(index, skill.id)}
                  >
                    {skill.name}
                  </CheckboxField>
                );
              })}
          </div>
        </ClassChoiceFields>
      )}

      {classId === "inventor" && classLevel === 1 && (
        <ClassChoiceFields>
          <SelectField
            label="Protótipo inicial"
            value={entry.featureChoices?.prototype?.type || ""}
            onChange={(event) => {
              const type = event.target.value;
              updateFeatureChoice(index, "prototype", {
                type,
                description: "",
                items:
                  type === "alchemical-items"
                    ? Array.from({ length: 10 }, () => ({
                        name: "",
                        price: "",
                      }))
                    : [],
              });
            }}
          >
            <option value="">Selecione o protótipo</option>
            <option value="superior-item">Um item superior</option>
            <option value="alchemical-items">
              Dez itens alquímicos (até T$ 500)
            </option>
          </SelectField>
          {entry.featureChoices?.prototype?.type === "superior-item" && (
            <TextField
              label="Item superior escolhido"
              value={entry.featureChoices.prototype.description || ""}
              onChange={(event) =>
                updateNestedFeatureChoice(
                  index,
                  "prototype",
                  "description",
                  event.target.value,
                )
              }
              placeholder="Descreva o item superior"
            />
          )}
          {entry.featureChoices?.prototype?.type === "alchemical-items" && (
            <div className="flex flex-col gap-2">
              <strong>Itens alquímicos (10)</strong>
              {Array.from({ length: 10 }, (_, itemIndex) => {
                const item =
                  entry.featureChoices!.prototype!.items?.[itemIndex] || {};
                return (
                  <div
                    className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_--spacing(30)]"
                    key={itemIndex}
                  >
                    <Input
                      aria-label={`Nome do item ${itemIndex + 1}`}
                      value={item.name || ""}
                      onChange={(event) =>
                        updatePrototypeItem(
                          index,
                          itemIndex,
                          "name",
                          event.target.value,
                        )
                      }
                      placeholder={`Item ${itemIndex + 1}`}
                    />
                    <Input
                      aria-label={`Preço do item ${itemIndex + 1} em T$`}
                      type="number"
                      min="0"
                      step="1"
                      value={item.price || ""}
                      onChange={(event) =>
                        updatePrototypeItem(
                          index,
                          itemIndex,
                          "price",
                          event.target.value,
                        )
                      }
                      placeholder="Preço em T$"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </ClassChoiceFields>
      )}

      {classId === "hunter" && [3, 7, 11, 15, 19].includes(classLevel) && (
        <ClassChoiceFields>
          <strong>Explorador</strong>
          {classLevel > 3 && (
            <SelectField
              label="Tipo de escolha"
              value={entry.featureChoices?.explorer?.mode || ""}
              onChange={(event) =>
                updateNestedFeatureChoice(
                  index,
                  "explorer",
                  "mode",
                  event.target.value,
                )
              }
            >
              <option value="">Selecione</option>
              <option value="new">Escolher novo terreno</option>
              <option value="improve">
                Aumentar bônus de terreno existente (+2)
              </option>
            </SelectField>
          )}
          <SelectField
            label="Terreno"
            value={entry.featureChoices?.explorer?.terrainId || ""}
            onChange={(event) => {
              if (classLevel === 3) {
                updateLevel(index, {
                  featureChoices: {
                    ...(entry.featureChoices || {}),
                    explorer: {
                      ...(entry.featureChoices?.explorer || {}),
                      mode: "new",
                      terrainId: event.target.value,
                    },
                  },
                });
              } else {
                updateNestedFeatureChoice(
                  index,
                  "explorer",
                  "terrainId",
                  event.target.value,
                );
              }
            }}
          >
            <option value="">Selecione um terreno</option>
            {hunterTerrainOptions
              .filter(([id]) => {
                const previous = context.previousExplorerTerrainBonuses;
                const mode =
                  classLevel === 3
                    ? "new"
                    : entry.featureChoices?.explorer?.mode;
                if (id === "tormenta" && classLevel < 11) {
                  return false;
                }
                return mode === "improve"
                  ? Object.hasOwn(previous, id)
                  : !Object.hasOwn(previous, id);
              })
              .map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                  {context.previousExplorerTerrainBonuses[id]
                    ? ` (+${context.previousExplorerTerrainBonuses[id]})`
                    : ""}
                </option>
              ))}
          </SelectField>
        </ClassChoiceFields>
      )}

      {classId === "trainer" && (
        <TrainerLevelChoices progress={progress} level={level} />
      )}

      {classes[classId]?.featureChoice?.level === classLevel && (
        <SelectField
          label={classes[classId]!.featureChoice!.label}
          value={
            (entry.featureChoices?.[classes[classId]!.featureChoice!.id] as
              string | undefined) || ""
          }
          onChange={(event) =>
            updateFeatureChoice(
              index,
              classes[classId]!.featureChoice!.id,
              event.target.value,
            )
          }
        >
          <option value="">Selecione</option>
          {classes[classId]!.featureChoice!.options.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
      )}

      {classId === "knight" && classLevel === 5 && (
        <SelectField
          label="Caminho do Cavaleiro"
          value={entry.featureChoices?.knightPath || ""}
          onChange={(event) =>
            updateFeatureChoice(index, "knightPath", event.target.value)
          }
        >
          <option value="">Selecione o caminho</option>
          <option value="bastion">Bastião</option>
          <option value="mount">Montaria</option>
        </SelectField>
      )}

      {classId === "paladin" && classLevel === 5 && (
        <SelectField
          label="Bênção da Justiça"
          value={entry.featureChoices?.paladinBlessing || ""}
          onChange={(event) =>
            updateFeatureChoice(index, "paladinBlessing", event.target.value)
          }
        >
          <option value="">Selecione a bênção</option>
          <option value="sacred-aegis">Égide Sagrada</option>
          <option value="sacred-mount">Montaria Sagrada</option>
        </SelectField>
      )}
    </>
  );
}

export default ClassLevelChoices;

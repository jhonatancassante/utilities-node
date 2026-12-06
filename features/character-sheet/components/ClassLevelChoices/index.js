import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import {} from "@/features/character-sheet/lib/labels.js";
import {} from "@/features/character-sheet/lib/power-options.js";
import {} from "@/features/character-sheet/lib/rules/choices.js";
import {} from "@/features/character-sheet/lib/rules/constants.js";
import {} from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import {} from "@/features/character-sheet/lib/rules/progression-selections.js";
import {} from "@/features/character-sheet/lib/rules/progression-validation.js";

import {
  hunterTerrainOptions,
  skillOptions,
} from "@/features/character-sheet/lib/progression-options.js";
import ProgressionNote, {
  ClassChoiceFields,
} from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

function ClassLevelChoices({ progress, level }) {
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
                <label className={styles.choiceCheck} key={skill.id}>
                  <input
                    type="checkbox"
                    checked={selected}
                    disabled={
                      !selected &&
                      (entry.featureChoices?.specialistSkillIds || []).length >=
                        limit
                    }
                    onChange={() => toggleSpecialistSkill(index, skill.id)}
                  />
                  {skill.name}
                </label>
              );
            })}
        </ClassChoiceFields>
      )}

      {classId === "inventor" && classLevel === 1 && (
        <ClassChoiceFields>
          <SelectField
            label="Protótipo inicial"
            compact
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
              compact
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
            <div className={styles.prototypeItems}>
              <strong>Itens alquímicos (10)</strong>
              {Array.from({ length: 10 }, (_, itemIndex) => {
                const item =
                  entry.featureChoices.prototype.items?.[itemIndex] || {};
                return (
                  <div key={itemIndex}>
                    <input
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
                    <input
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
              compact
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
            compact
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

      {classId === "knight" && classLevel === 5 && (
        <SelectField
          label="Caminho do Cavaleiro"
          compact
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
          compact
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

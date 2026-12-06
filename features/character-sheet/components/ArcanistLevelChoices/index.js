import SelectField from "@/components/SelectField";
import {} from "@/features/character-sheet/lib/labels.js";
import {} from "@/features/character-sheet/lib/power-options.js";
import {} from "@/features/character-sheet/lib/rules/choices.js";
import { ARCANIST_PATH_LABELS } from "@/features/character-sheet/lib/rules/constants.js";
import { sorcererBloodlines } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import {} from "@/features/character-sheet/lib/rules/progression-selections.js";
import {} from "@/features/character-sheet/lib/rules/progression-validation.js";

import {} from "@/features/character-sheet/lib/progression-options.js";
import { ClassChoiceFields } from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

function ArcanistLevelChoices({ progress, level }) {
  const {
    allSelectedKnownSpellIds,
    progression,
    updateClassChoice,
    updateBloodlineChoice,
    classChoices,
  } = progress;
  const { classId, classLevel } = level;

  return (
    <>
      {classId === "arcanist" && classLevel === 1 && (
        <SelectField
          label="Caminho do Arcanista"
          compact
          value={classChoices.arcanist?.magicPath || ""}
          onChange={(event) =>
            updateClassChoice("arcanist", "magicPath", event.target.value)
          }
        >
          <option value="">Selecione o caminho</option>
          {Object.keys(classes.arcanist.magicPaths).map((path) => (
            <option key={path} value={path}>
              {ARCANIST_PATH_LABELS[path]}
            </option>
          ))}
        </SelectField>
      )}

      {classId === "arcanist" &&
        classLevel === 1 &&
        classChoices.arcanist?.magicPath === "sorcerer" && (
          <ClassChoiceFields>
            <SelectField
              label="Linhagem sobrenatural"
              compact
              value={classChoices.arcanist?.bloodlineId || ""}
              onChange={(event) =>
                updateClassChoice("arcanist", "bloodlineId", event.target.value)
              }
            >
              <option value="">Selecione uma linhagem</option>
              {Object.entries(sorcererBloodlines).map(([id, bloodline]) => (
                <option key={id} value={id}>
                  {bloodline.name}
                </option>
              ))}
            </SelectField>
            {classChoices.arcanist?.bloodlineId === "draconic" && (
              <SelectField
                label="Tipo de dano dracônico"
                compact
                value={
                  classChoices.arcanist?.bloodlineChoices?.damageType || ""
                }
                onChange={(event) =>
                  updateBloodlineChoice("damageType", event.target.value)
                }
              >
                <option value="">Selecione o tipo de dano</option>
                {[
                  ["acid", "Ácido"],
                  ["electricity", "Eletricidade"],
                  ["fire", "Fogo"],
                  ["cold", "Frio"],
                ].map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </SelectField>
            )}
            {classChoices.arcanist?.bloodlineId === "fey" && (
              <SelectField
                label="Magia da linhagem feérica (magia adicional de 1º círculo)"
                compact
                value={classChoices.arcanist?.bloodlineChoices?.spellId || ""}
                onChange={(event) =>
                  updateBloodlineChoice("spellId", event.target.value)
                }
              >
                <option value="">Selecione uma magia</option>
                {spells
                  .filter(
                    (spell) =>
                      spell.circle === 1 &&
                      ["enchantment", "illusion"].includes(spell.school),
                  )
                  .map((spell) => (
                    <option key={spell.id} value={spell.id}>
                      {spell.name}
                    </option>
                  ))}
              </SelectField>
            )}
            {classChoices.arcanist?.bloodlineId === "red" &&
              progression.selectedPowers.class.includes("improved-heritage") &&
              progression.selectedPowers.tormenta.length > 0 && (
                <div className={styles.field}>
                  <span>
                    Magias da linhagem rubra (
                    {
                      (classChoices.arcanist?.bloodlineChoices?.spellIds || [])
                        .length
                    }
                    /{progression.selectedPowers.tormenta.length})
                  </span>
                  {Array.from(
                    {
                      length: progression.selectedPowers.tormenta.length,
                    },
                    (_, index) => (
                      <select
                        key={index}
                        value={
                          classChoices.arcanist?.bloodlineChoices?.spellIds?.[
                            index
                          ] || ""
                        }
                        onChange={(event) => {
                          const spellIds = [
                            ...(classChoices.arcanist?.bloodlineChoices
                              ?.spellIds || []),
                          ];
                          spellIds[index] = event.target.value;
                          updateBloodlineChoice("spellIds", spellIds);
                        }}
                      >
                        <option value="">Selecione uma magia conhecida</option>
                        {spells
                          .filter((spell) =>
                            allSelectedKnownSpellIds.includes(spell.id),
                          )
                          .map((spell) => (
                            <option
                              key={spell.id}
                              value={spell.id}
                              disabled={(
                                classChoices.arcanist?.bloodlineChoices
                                  ?.spellIds || []
                              ).some(
                                (selectedId, selectedIndex) =>
                                  selectedIndex !== index &&
                                  selectedId === spell.id,
                              )}
                            >
                              {spell.name} ({spell.circle}º círculo)
                            </option>
                          ))}
                      </select>
                    ),
                  )}
                </div>
              )}
          </ClassChoiceFields>
        )}
    </>
  );
}

export default ArcanistLevelChoices;

import SelectField from "@/components/SelectField";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import type { LevelModel } from "@/features/character-sheet/lib/level-model.ts";
import {
  ARCANIST_PATH_LABELS,
  type ArcanistPath,
} from "@/features/character-sheet/lib/rules/constants.ts";
import { sorcererBloodlines } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import {
  spellsByName as spells,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.ts";

import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import { ClassChoiceFields } from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

type ArcanistLevelChoicesProps = {
  // Na criação a evolução vem do resumo, que pode faltar em parte.
  progress: Pick<
    CharacterProgressionState,
    "allSelectedKnownSpellIds" | "classChoices"
  > & {
    progression: Partial<
      Pick<
        CharacterProgressionState["progression"],
        "classLevels" | "effectiveAttributes" | "selectedPowers"
      >
    >;
  } & Pick<
      CharacterProgressionState,
      "updateClassChoice" | "updateBloodlineChoice"
    >;
  level: Pick<LevelModel, "classId" | "classLevel">;
  hidePath?: boolean;
};

// `hidePath` tira o caminho, que na criação tem campo próprio.
function ArcanistLevelChoices({
  progress,
  level,
  hidePath = false,
}: ArcanistLevelChoicesProps) {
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
      {!hidePath && classId === "arcanist" && classLevel === 1 && (
        <SelectField
          label="Caminho do Arcanista"
          compact
          value={classChoices.arcanist?.magicPath || ""}
          onChange={(event) =>
            updateClassChoice("arcanist", "magicPath", event.target.value)
          }
        >
          <option value="">Selecione o caminho</option>
          {Object.keys(classes.arcanist!.magicPaths!).map((path) => (
            <option key={path} value={path}>
              {ARCANIST_PATH_LABELS[path as ArcanistPath]}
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
                  {bloodline.source ? " (Deuses de Arton)" : ""}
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
              <PowerChoiceList
                label="Magia da linhagem feérica (magia adicional de 1º círculo)"
                name="Magia da linhagem feérica"
                compact
                allowEmpty={false}
                emptyLabel="Selecione uma magia"
                options={toSpellChoiceOptions(
                  spells.filter(
                    (spell) =>
                      spell.circle === 1 &&
                      ["enchantment", "illusion"].includes(spell.school),
                  ),
                )}
                selected={
                  classChoices.arcanist?.bloodlineChoices?.spellId || ""
                }
                onChange={(value) => updateBloodlineChoice("spellId", value)}
              />
            )}
            {classChoices.arcanist?.bloodlineId === "blessed" &&
              (() => {
                const choices = classChoices.arcanist?.bloodlineChoices || {};
                const deity = deities[choices.deityId as string];
                const arcanistLevel = progression.classLevels?.arcanist || 0;
                const wisdom = Math.max(
                  0,
                  progression.effectiveAttributes?.wisdom || 0,
                );
                const maximumCircle = Math.min(
                  wisdom,
                  Math.min(5, 1 + Math.floor((arcanistLevel - 1) / 4)),
                );
                const superiorSpellIds = choices.superiorSpellIds || {};

                return (
                  <>
                    <SelectField
                      label="Deus maior da linhagem abençoada"
                      compact
                      value={choices.deityId || ""}
                      onChange={(event) => {
                        updateBloodlineChoice("deityId", event.target.value);
                        updateBloodlineChoice("powerId", "");
                      }}
                    >
                      <option value="">Selecione o deus</option>
                      {Object.values(deities)
                        .filter((entry) => !entry.minor)
                        .map((entry) => (
                          <option key={entry.id} value={entry.id}>
                            {entry.name}
                          </option>
                        ))}
                    </SelectField>
                    <PowerChoiceList
                      label="Magia divina de 1º círculo da linhagem abençoada"
                      name="Magia da linhagem abençoada"
                      compact
                      allowEmpty={false}
                      emptyLabel="Selecione uma magia"
                      options={toSpellChoiceOptions(
                        spells.filter(
                          (spell) =>
                            spell.circle === 1 && spell.type === "divine",
                        ),
                      )}
                      selected={choices.spellId || ""}
                      onChange={(value) =>
                        updateBloodlineChoice("spellId", value)
                      }
                    />
                    {arcanistLevel >= 2 && deity && (
                      <SelectField
                        label="Poder concedido da linhagem abençoada (com aprovação do mestre)"
                        compact
                        value={choices.powerId || ""}
                        onChange={(event) =>
                          updateBloodlineChoice("powerId", event.target.value)
                        }
                      >
                        <option value="">Selecione o poder</option>
                        {(deity.grantedPowers || []).map((powerId) => (
                          <option key={powerId} value={powerId}>
                            {grantedPowers[powerId]?.name || powerId}
                          </option>
                        ))}
                      </SelectField>
                    )}
                    {progression.selectedPowers!.class.includes(
                      "superior-heritage",
                    ) &&
                      Array.from(
                        { length: maximumCircle },
                        (_, index) => index + 1,
                      ).map((circle) => (
                        <PowerChoiceList
                          key={circle}
                          label={`Magia divina de ${circle}º círculo (herança superior; troca diária)`}
                          name={`Magia divina de ${circle}º círculo da herança superior`}
                          compact
                          emptyLabel="Nenhuma"
                          options={toSpellChoiceOptions(
                            spells.filter(
                              (spell) =>
                                spell.circle === circle &&
                                spell.type === "divine",
                            ),
                          )}
                          selected={superiorSpellIds[circle] || ""}
                          onChange={(value) =>
                            updateBloodlineChoice("superiorSpellIds", {
                              ...superiorSpellIds,
                              [circle]: value,
                            })
                          }
                        />
                      ))}
                  </>
                );
              })()}
            {classChoices.arcanist?.bloodlineId === "red" &&
              progression.selectedPowers!.class.includes("improved-heritage") &&
              progression.selectedPowers!.tormenta.length > 0 && (
                <div className={styles.field}>
                  <span>
                    Magias da linhagem rubra (
                    {
                      (classChoices.arcanist?.bloodlineChoices?.spellIds || [])
                        .length
                    }
                    /{progression.selectedPowers!.tormenta.length})
                  </span>
                  {Array.from(
                    {
                      length: progression.selectedPowers!.tormenta.length,
                    },
                    (_, index) => (
                      <PowerChoiceList
                        key={index}
                        name={`Magia da linhagem rubra ${index + 1}`}
                        allowEmpty={false}
                        emptyLabel="Selecione uma magia conhecida"
                        options={toSpellChoiceOptions(
                          spells.filter((spell) =>
                            allSelectedKnownSpellIds.includes(spell.id),
                          ),
                          (spell) =>
                            (
                              classChoices.arcanist?.bloodlineChoices
                                ?.spellIds || []
                            ).some(
                              (selectedId, selectedIndex) =>
                                selectedIndex !== index &&
                                selectedId === spell.id,
                            ),
                        )}
                        selected={
                          classChoices.arcanist?.bloodlineChoices?.spellIds?.[
                            index
                          ] || ""
                        }
                        onChange={(value) => {
                          const spellIds = [
                            ...(classChoices.arcanist?.bloodlineChoices
                              ?.spellIds || []),
                          ];
                          spellIds[index] = value;
                          updateBloodlineChoice("spellIds", spellIds);
                        }}
                      />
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

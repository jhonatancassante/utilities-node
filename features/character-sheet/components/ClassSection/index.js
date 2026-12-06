import FieldError from "@/components/FieldError";
import NumberField from "@/components/NumberField";
import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import {
  skillOptions,
  spellSchoolOptions,
} from "@/features/character-sheet/lib/creation-view.js";
import { SPELLCASTING_CLASS_IDS } from "@/features/character-sheet/lib/rules/constants.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

import styles from "@/features/character-sheet/components/CharacterCreator/CharacterCreator.module.css";

function ClassSection({ character }) {
  const {
    draft,
    actions,
    validation,
    hasStarted,
    getFieldErrors,
    initialSpellcastingProgress,
  } = character;

  return (
    <>
      {draft.classId === "rogue" && (
        <div className={styles.subsection}>
          <h3>Especialista</h3>
          <p className={styles.helper}>
            Escolha {Math.max(1, validation.attributes?.intelligence || 0)}{" "}
            perícia(s) nas quais o personagem já seja treinado.
          </p>
          <ToggleList
            name="Perícias de Especialista"
            options={skillOptions
              .filter(({ id }) => (validation.trainedSkills || []).includes(id))
              .map(({ id, name }) => ({ id, name }))}
            selected={draft.classFeatureChoices?.specialistSkillIds || []}
            maxSelection={Math.max(1, validation.attributes?.intelligence || 0)}
            onToggle={(id) =>
              actions.toggleClassFeatureValue("specialistSkillIds", id)
            }
          />
          <FieldError id="initial-specialist-error">
            {getFieldErrors("especialista").join(" ")}
          </FieldError>
        </div>
      )}

      {draft.classId === "inventor" && (
        <div className={styles.subsection}>
          <h3>Protótipo inicial</h3>
          <SelectField
            label="Tipo de protótipo"
            errorId="initial-prototype-type-error"
            error={getFieldErrors("escolha o tipo de protótipo").join(" ")}
            value={draft.classFeatureChoices?.prototype?.type || ""}
            onChange={(event) => {
              const type = event.target.value;
              actions.setClassFeatureChoice("prototype", {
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
          {draft.classFeatureChoices?.prototype?.type === "superior-item" && (
            <TextField
              label="Item superior escolhido"
              errorId="initial-prototype-description-error"
              error={getFieldErrors("item superior").join(" ")}
              value={draft.classFeatureChoices.prototype.description || ""}
              onChange={(event) =>
                actions.setClassFeatureChoice("prototype", {
                  ...draft.classFeatureChoices.prototype,
                  description: event.target.value,
                })
              }
              placeholder="Descreva o item superior"
            />
          )}
          {draft.classFeatureChoices?.prototype?.type ===
            "alchemical-items" && (
            <div className={styles.subsection}>
              <strong>Itens alquímicos (10)</strong>
              {Array.from({ length: 10 }, (_, itemIndex) => {
                const item =
                  draft.classFeatureChoices.prototype.items?.[itemIndex] || {};
                return (
                  <div className={styles.fieldGrid} key={itemIndex}>
                    <TextField
                      label={<>Item {itemIndex + 1}</>}
                      value={item.name || ""}
                      onChange={(event) =>
                        actions.setPrototypeItem(
                          itemIndex,
                          "name",
                          event.target.value,
                        )
                      }
                      placeholder="Nome do item"
                    />
                    <NumberField
                      label="Preço em T$"
                      min="0"
                      step="1"
                      value={item.price || ""}
                      onChange={(event) =>
                        actions.setPrototypeItem(
                          itemIndex,
                          "price",
                          event.target.value,
                        )
                      }
                      placeholder="Preço"
                    />
                  </div>
                );
              })}
              <FieldError id="initial-prototype-items-error">
                {getFieldErrors("protótipo alquímico", "t$ 500").join(" ")}
              </FieldError>
            </div>
          )}
        </div>
      )}

      {SPELLCASTING_CLASS_IDS.includes(draft.classId) && (
        <section className={styles.subsection}>
          <h3>Conjuração e magias iniciais</h3>
          <p className={styles.helper}>
            As escolas e as magias conhecidas são definidas durante a criação do
            personagem.
          </p>

          {["bard", "druid"].includes(draft.classId) && (
            <>
              <ToggleList
                name="Escolas de magia"
                options={spellSchoolOptions.map(([id, name]) => ({
                  id,
                  name,
                }))}
                selected={draft.selectedSchoolsByClass?.[draft.classId] || []}
                maxSelection={3}
                onToggle={actions.toggleSchool}
              />
              <FieldError id="initial-magic-schools-error">
                {hasStarted &&
                (draft.selectedSchoolsByClass?.[draft.classId] || []).length !==
                  3
                  ? "Escolha exatamente três escolas de magia."
                  : ""}
              </FieldError>
            </>
          )}

          {draft.classId === "arcanist" && !draft.classChoices.magicPath && (
            <p className={styles.helper}>
              Selecione o caminho do Arcanista para liberar as escolhas de
              magias iniciais.
            </p>
          )}

          {initialSpellcastingProgress && (
            <>
              <p className={styles.helper}>
                {initialSpellcastingProgress.knownSpells} magias conhecidas ·
                círculo máximo {initialSpellcastingProgress.maximumCircle}
              </p>
              <div className={styles.fieldGrid}>
                {Array.from(
                  { length: initialSpellcastingProgress.knownSpells },
                  (_, index) => {
                    const selectedSpells =
                      draft.knownSpellsByClass?.[draft.classId] || [];
                    const selectedSpell = selectedSpells[index] || "";
                    const availableSpells = spells.filter(
                      (spell) =>
                        spell.type === initialSpellcastingProgress.type &&
                        spell.circle <=
                          initialSpellcastingProgress.maximumCircle &&
                        (!initialSpellcastingProgress.selectedSchools.length ||
                          initialSpellcastingProgress.selectedSchools.includes(
                            spell.school,
                          )),
                    );

                    return (
                      <SelectField
                        label={<>Magia conhecida {index + 1}</>}
                        key={index}
                        errorId={"initial-known-spell-" + index}
                        error={
                          hasStarted && !selectedSpell
                            ? "Escolha uma magia para este espaço."
                            : ""
                        }
                        value={selectedSpell}
                        onChange={(event) =>
                          actions.setSpellSelection(
                            "knownSpellsByClass",
                            draft.classId,
                            index,
                            event.target.value,
                          )
                        }
                      >
                        <option value="">Selecione uma magia</option>
                        {availableSpells.map((spell) => (
                          <option
                            key={spell.id}
                            value={spell.id}
                            disabled={
                              selectedSpells.includes(spell.id) &&
                              selectedSpell !== spell.id
                            }
                          >
                            {spell.name} ({spell.circle}º círculo)
                          </option>
                        ))}
                      </SelectField>
                    );
                  },
                )}
              </div>
            </>
          )}
        </section>
      )}
    </>
  );
}

export default ClassSection;

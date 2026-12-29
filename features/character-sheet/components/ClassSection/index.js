import ArcanistLevelChoices from "@/features/character-sheet/components/ArcanistLevelChoices";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import FieldError from "@/components/FieldError";
import NumberField from "@/components/NumberField";
import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import TrainerCompanionFields from "@/features/character-sheet/components/TrainerCompanionFields";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import {
  skillOptions,
  spellSchoolOptions,
} from "@/features/character-sheet/lib/creation-view.js";
import { spellcastingRules } from "@/features/character-sheet/lib/rules/data/spellcasting.js";
import { getSelectedKnownSpellIds } from "@/features/character-sheet/lib/rules/progression-selections.js";
import { SPELLCASTING_CLASS_IDS } from "@/features/character-sheet/lib/rules/constants.js";
import {
  spellsByName as spells,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.js";
import { isSpellAllowedForDeity } from "@/features/character-sheet/lib/rules/spellcasting.js";

import {
  SheetFieldGrid,
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

function ClassSection({ character }) {
  const {
    draft,
    actions,
    validation,
    hasStarted,
    getFieldErrors,
    initialSpellcastingProgress,
    progressionSummary,
  } = character;
  const spellRules = spellcastingRules[draft.classId];
  // Escolas à escolha: algumas variantes têm as escolas fixas pela classe.
  const schoolCount = spellRules?.fixedSchools
    ? 0
    : (spellRules?.allowedSchools ?? 0);
  // A linhagem fica guardada na evolução, que já é quem a valida.
  const { classChoices, levels, updateClassChoice, updateBloodlineChoice } =
    progressionSummary ?? {};
  const bloodlineChoices = {
    ...classChoices,
    arcanist: {
      ...classChoices?.arcanist,
      magicPath: draft.classChoices.magicPath,
    },
  };

  return (
    <>
      {draft.classId === "rogue" && (
        <SheetSubSection>
          <h3>Especialista</h3>
          <SheetHelper>
            Escolha {Math.max(1, validation.attributes?.intelligence || 0)}{" "}
            perícia(s) nas quais o personagem já seja treinado.
          </SheetHelper>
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
        </SheetSubSection>
      )}

      {draft.classId === "trainer" && (
        <SheetSubSection>
          <h3>Melhor amigo</h3>
          <SheetHelper>
            Seu melhor amigo é um parceiro iniciante com ficha completa. Defina
            o tipo, o tamanho, a arma natural, três perícias e dois truques.
          </SheetHelper>
          <TrainerCompanionFields
            value={draft.classFeatureChoices?.companion || {}}
            onChange={(value) =>
              actions.setClassFeatureChoice("companion", value)
            }
          />
          <FieldError id="initial-trainer-error">
            {getFieldErrors("melhor amigo").join(" ")}
          </FieldError>
        </SheetSubSection>
      )}

      {draft.classId === "inventor" && (
        <SheetSubSection>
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
            <SheetSubSection>
              <strong>Itens alquímicos (10)</strong>
              {Array.from({ length: 10 }, (_, itemIndex) => {
                const item =
                  draft.classFeatureChoices.prototype.items?.[itemIndex] || {};
                return (
                  <SheetFieldGrid key={itemIndex}>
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
                  </SheetFieldGrid>
                );
              })}
              <FieldError id="initial-prototype-items-error">
                {getFieldErrors("protótipo alquímico", "t$ 500").join(" ")}
              </FieldError>
            </SheetSubSection>
          )}
        </SheetSubSection>
      )}

      {SPELLCASTING_CLASS_IDS.includes(draft.classId) && (
        <SheetSubSection as="section">
          <h3>Conjuração e magias iniciais</h3>
          <SheetHelper>
            As escolas e as magias conhecidas são definidas durante a criação do
            personagem.
          </SheetHelper>

          {schoolCount > 0 && (
            <>
              <ToggleList
                name="Escolas de magia"
                options={spellSchoolOptions.map(([id, name]) => ({
                  id,
                  name,
                }))}
                selected={draft.selectedSchoolsByClass?.[draft.classId] || []}
                maxSelection={schoolCount}
                onToggle={actions.toggleSchool}
              />
              <FieldError id="initial-magic-schools-error">
                {hasStarted &&
                (draft.selectedSchoolsByClass?.[draft.classId] || []).length !==
                  schoolCount
                  ? `Escolha exatamente ${schoolCount} escolas de magia.`
                  : ""}
              </FieldError>
            </>
          )}

          {draft.classId === "arcanist" && !draft.classChoices.magicPath && (
            <SheetHelper>
              Selecione o caminho do Arcanista para liberar as escolhas de
              magias iniciais.
            </SheetHelper>
          )}

          {draft.classId === "arcanist" &&
            draft.classChoices.magicPath === "sorcerer" &&
            progressionSummary && (
              <SheetSubSection>
                <ArcanistLevelChoices
                  hidePath
                  level={{ classId: "arcanist", classLevel: 1 }}
                  progress={{
                    allSelectedKnownSpellIds: getSelectedKnownSpellIds(
                      draft.knownSpellsByClass || {},
                      levels,
                      bloodlineChoices,
                    ),
                    progression: progressionSummary,
                    classChoices: bloodlineChoices,
                    updateClassChoice,
                    updateBloodlineChoice,
                  }}
                />
              </SheetSubSection>
            )}

          {initialSpellcastingProgress && (
            <>
              <SheetHelper>
                {initialSpellcastingProgress.knownSpells} magias conhecidas ·
                círculo máximo {initialSpellcastingProgress.maximumCircle}
              </SheetHelper>
              <SheetFieldGrid>
                {Array.from(
                  { length: initialSpellcastingProgress.knownSpells },
                  (_, index) => {
                    const selectedSpells =
                      draft.knownSpellsByClass?.[draft.classId] || [];
                    const selectedSpell = selectedSpells[index] || "";
                    const availableSpells = spells.filter(
                      (spell) =>
                        isSpellAllowedForDeity(spell.id, draft.deityId) &&
                        spell.type === initialSpellcastingProgress.type &&
                        spell.circle <=
                          initialSpellcastingProgress.maximumCircle &&
                        (!initialSpellcastingProgress.selectedSchools.length ||
                          initialSpellcastingProgress.selectedSchools.includes(
                            spell.school,
                          )),
                    );

                    return (
                      <PowerChoiceList
                        label={<>Magia conhecida {index + 1}</>}
                        name={`Magia conhecida ${index + 1}`}
                        key={index}
                        allowEmpty={false}
                        emptyLabel="Selecione uma magia"
                        errorId={"initial-known-spell-" + index}
                        error={
                          hasStarted && !selectedSpell
                            ? "Escolha uma magia para este espaço."
                            : ""
                        }
                        options={toSpellChoiceOptions(
                          availableSpells,
                          (spell) =>
                            selectedSpells.includes(spell.id) &&
                            selectedSpell !== spell.id,
                        )}
                        selected={selectedSpell}
                        onChange={(value) =>
                          actions.setSpellSelection(
                            "knownSpellsByClass",
                            draft.classId,
                            index,
                            value,
                          )
                        }
                      />
                    );
                  },
                )}
              </SheetFieldGrid>
            </>
          )}
        </SheetSubSection>
      )}
    </>
  );
}

export default ClassSection;

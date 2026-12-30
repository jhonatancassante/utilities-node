import ArcanistLevelChoices from "@/features/character-sheet/components/ArcanistLevelChoices";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import NumberField from "@/features/character-sheet/components/NumberField";
import SelectField from "@/components/SelectField";
import TextField from "@/features/character-sheet/components/TextField";
import TrainerCompanionFields from "@/features/character-sheet/components/TrainerCompanionFields";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { spellSchoolOptions } from "@/features/character-sheet/lib/creation-view.ts";
import { spellcastingRules } from "@/features/character-sheet/lib/rules/data/spellcasting.ts";
import { getSelectedKnownSpellIds } from "@/features/character-sheet/lib/rules/progression-selections.ts";
import { SPELLCASTING_CLASS_IDS } from "@/features/character-sheet/lib/rules/constants.ts";
import {
  spellsByName as spells,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.ts";
import { isSpellAllowedForDeity } from "@/features/character-sheet/lib/rules/spellcasting.ts";

import {
  SheetFieldGrid,
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

function ClassSection({ character }: { character: CharacterCreation }) {
  const {
    draft,
    actions,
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
  // A linhagem fica guardada na evolução, que já é quem a valida. Havendo
  // resumo, ele traz os níveis e as duas funções.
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
      {draft.classId === "trainer" && (
        <SheetSubSection
          label="Melhor amigo"
          error={getFieldErrors("companion").join(" ")}
          errorId="initial-trainer-error"
        >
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
        </SheetSubSection>
      )}

      {draft.classId === "inventor" && (
        <SheetSubSection>
          <h3>Protótipo inicial</h3>
          <SelectField
            label="Tipo de protótipo"
            errorId="initial-prototype-type-error"
            error={getFieldErrors("prototypeType").join(" ")}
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
              error={getFieldErrors("prototypeItem").join(" ")}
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
            <SheetSubSection
              label="Itens alquímicos"
              error={getFieldErrors("prototypeItems").join(" ")}
              errorId="initial-prototype-items-error"
            >
              <strong>Itens alquímicos (10)</strong>
              {Array.from({ length: 10 }, (_, itemIndex) => {
                const item =
                  draft.classFeatureChoices.prototype!.items?.[itemIndex] || {};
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
            </SheetSubSection>
          )}
        </SheetSubSection>
      )}

      {SPELLCASTING_CLASS_IDS.includes(draft.classId) && (
        <SheetSubSection
          as="section"
          label="Magias iniciais"
          error={getFieldErrors("spells").join(" ")}
          errorId="initial-spells-error"
        >
          <h3>Conjuração e magias iniciais</h3>
          <SheetHelper>
            As escolas e as magias conhecidas são definidas durante a criação do
            personagem.
          </SheetHelper>

          {schoolCount > 0 && (
            <ToggleList
              name="Escolas de magia"
              errorId="initial-magic-schools-error"
              error={getFieldErrors("schools").join(" ")}
              options={spellSchoolOptions.map(([id, name]) => ({
                id,
                name,
              }))}
              selected={draft.selectedSchoolsByClass?.[draft.classId] || []}
              maxSelection={schoolCount}
              onToggle={actions.toggleSchool}
            />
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
              <SheetSubSection
                label="Linhagem sobrenatural"
                error={getFieldErrors("bloodline").join(" ")}
                errorId="initial-bloodline-error"
              >
                <ArcanistLevelChoices
                  hidePath
                  level={{ classId: "arcanist", classLevel: 1 }}
                  progress={{
                    allSelectedKnownSpellIds: getSelectedKnownSpellIds(
                      draft.knownSpellsByClass || {},
                      levels!,
                      bloodlineChoices,
                    ),
                    progression: progressionSummary,
                    classChoices: bloodlineChoices,
                    updateClassChoice: updateClassChoice!,
                    updateBloodlineChoice: updateBloodlineChoice!,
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

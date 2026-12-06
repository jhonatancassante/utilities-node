import FieldError from "@/components/FieldError";
import SelectField from "@/components/SelectField";
import CraftSpecializationField from "@/features/character-sheet/components/CraftSpecializationField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import {
  powerOptions,
  skillOptions,
  tormentaPowerOptions,
} from "@/features/character-sheet/lib/creation-view.js";
import {
  getPowerName,
  getSkillName,
} from "@/features/character-sheet/lib/labels.js";
import { isPowerRepeatable } from "@/features/character-sheet/lib/rules/creation-selections.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";

import styles from "@/features/character-sheet/components/CharacterCreator/CharacterCreator.module.css";

function OriginSection({ character }) {
  const { draft, actions, view, getFieldErrors, selectedOrigin } = character;
  const { getUnavailableSkillIds, getUnavailablePowerIds, getPowerOptions } =
    view;

  return (
    selectedOrigin &&
    draft.raceId !== "golem" && (
      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.step}>05</span>
          <div>
            <h2>Benefícios da origem</h2>
            <p>
              Escolha dois benefícios entre as opções concedidas pela origem.
            </p>
          </div>
        </div>
        {draft.originId === "amnesiac" ? (
          <div className={styles.fieldGrid}>
            <SelectField
              label="Perícia definida pelo mestre"
              value={draft.originSpecialSelections.gameMasterSkill || ""}
              onChange={(event) =>
                actions.setNested(
                  "originSpecialSelections",
                  "gameMasterSkill",
                  event.target.value,
                )
              }
            >
              <option value="">Selecione</option>
              {skillOptions.map((skill) => (
                <option
                  value={skill.id}
                  key={skill.id}
                  disabled={getUnavailableSkillIds("gameMasterSkill").includes(
                    skill.id,
                  )}
                >
                  {skill.name}
                </option>
              ))}
            </SelectField>
            {
              <CraftSpecializationField
                character={character}
                source={"gameMasterSkill"}
                selected={
                  draft.originSpecialSelections.gameMasterSkill === "craft"
                    ? [draft.originSpecialSelections.gameMasterSkill]
                    : []
                }
              />
            }
            <div className={styles.field}>
              <span>Poder geral definido pelo mestre</span>
              <PowerChoiceList
                name="Poder geral do Amnésico"
                options={getPowerOptions(powerOptions, "gameMasterPower")}
                selected={draft.originSpecialSelections.gameMasterPower || ""}
                onChange={(id) =>
                  actions.setNested(
                    "originSpecialSelections",
                    "gameMasterPower",
                    id,
                  )
                }
                emptyLabel="Selecione um poder"
              />
            </div>
            <p className={styles.helper}>
              O Amnésico recebe Lembranças Graduais automaticamente.
            </p>
          </div>
        ) : (
          <>
            <div className={styles.fieldGrid}>
              <div>
                <h3>Perícias da origem</h3>
                <ToggleList
                  name="Perícias da origem"
                  options={selectedOrigin.skills.map((id) => ({
                    id,
                    name: getSkillName(id),
                  }))}
                  selected={draft.originSkills}
                  disabledIds={getUnavailableSkillIds("originSkills")}
                  maxSelection={
                    2 -
                    draft.originPowers.length -
                    Number(Boolean(draft.originSpecialSelections.combatPower)) -
                    Number(Boolean(draft.originSpecialSelections.tormentaPower))
                  }
                  onToggle={(id) => actions.changeArray("originSkills", id)}
                />
                {
                  <CraftSpecializationField
                    character={character}
                    source={"originSkills"}
                    selected={draft.originSkills}
                    allowedOptions={selectedOrigin.specializations}
                  />
                }
              </div>
              <div>
                <h3>Poderes da origem</h3>
                <ToggleList
                  name="Poderes da origem"
                  options={getPowerOptions(
                    selectedOrigin.powers.map((id) => ({
                      id,
                      name: getPowerName(id),
                      requirements:
                        generalPowers[id]?.requirements ||
                        grantedPowers[id]?.requirements ||
                        {},
                      repeatable: isPowerRepeatable(id),
                    })),
                    "originPowers",
                  )}
                  selected={draft.originPowers}
                  disabledIds={getUnavailablePowerIds("originPowers")}
                  maxSelection={
                    2 -
                    draft.originSkills.length -
                    Number(Boolean(draft.originSpecialSelections.combatPower)) -
                    Number(Boolean(draft.originSpecialSelections.tormentaPower))
                  }
                  onToggle={(id, action) =>
                    actions.changeArray("originPowers", id, action)
                  }
                />
                <FieldError id="origin-powers-error">
                  {getFieldErrors(
                    "poder(es) selecionado(s) mais de uma vez",
                    "não escolha o mesmo poder",
                  ).join(" ")}
                </FieldError>
              </div>
            </div>

            {selectedOrigin.specialChoices?.includes("one-combat-power") && (
              <div className={styles.field}>
                <span>Poder de combate adicional (escolha especial)</span>
                <PowerChoiceList
                  name="Poder de combate adicional da origem"
                  options={getPowerOptions(
                    powerOptions.filter((power) => power.category === "combat"),
                    "combatPower",
                  )}
                  selected={draft.originSpecialSelections.combatPower || ""}
                  onChange={(id) =>
                    actions.setNested(
                      "originSpecialSelections",
                      "combatPower",
                      id,
                    )
                  }
                  emptyLabel="Selecione um poder"
                />
              </div>
            )}
            {selectedOrigin.specialChoices?.includes("one-tormenta-power") && (
              <div className={styles.field}>
                <span>Poder da Tormenta adicional (escolha especial)</span>
                <PowerChoiceList
                  name="Poder da Tormenta adicional da origem"
                  options={getPowerOptions(
                    tormentaPowerOptions,
                    "tormentaPower",
                  )}
                  selected={draft.originSpecialSelections.tormentaPower || ""}
                  onChange={(id) =>
                    actions.setNested(
                      "originSpecialSelections",
                      "tormentaPower",
                      id,
                    )
                  }
                  emptyLabel="Selecione um poder"
                />
              </div>
            )}
          </>
        )}
        <FieldError id="origin-benefits-error">
          {getFieldErrors(
            "benefícios da origem",
            "escolha exatamente dois benefícios",
            "amnésico",
            "poder(es) selecionado(s) mais de uma vez",
          ).join(" ")}
        </FieldError>
      </section>
    )
  );
}

export default OriginSection;

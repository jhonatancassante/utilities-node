import FieldError from "@/components/FieldError";
import SelectField from "@/components/SelectField";
import CraftSpecializationField from "@/features/character-sheet/components/CraftSpecializationField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import RegionalOriginSection from "@/features/character-sheet/components/RegionalOriginSection";
import SkillToggleList from "@/features/character-sheet/components/SkillToggleList";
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
import { raceAllowsOrigin } from "@/features/character-sheet/lib/rules/choices.js";
import {
  ageAllowsOrigin,
  getAgeOriginBenefitCount,
} from "@/features/character-sheet/lib/rules/age.js";
import { isPowerRepeatable } from "@/features/character-sheet/lib/rules/creation-selections.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";

import SheetSection, {
  SheetFieldGrid,
  SheetHelper,
} from "@/features/character-sheet/components/SheetSection";

function OriginSection({ character, startLevel = 1 }) {
  const { draft, actions, view, getFieldErrors, selectedOrigin } = character;
  const { getUnavailableSkillIds, getUnavailablePowerIds, getPowerOptions } =
    view;
  const originAllowed =
    raceAllowsOrigin(draft.raceId) && ageAllowsOrigin(draft.ageBracket);
  const maxBenefits = getAgeOriginBenefitCount(draft.ageBracket);
  const originBenefitCount =
    draft.originSkills.length +
    draft.originPowers.length +
    Number(Boolean(draft.originSpecialSelections.combatPower)) +
    Number(Boolean(draft.originSpecialSelections.tormentaPower));

  if (selectedOrigin?.regional && originAllowed) {
    return (
      <RegionalOriginSection character={character} startLevel={startLevel} />
    );
  }

  return (
    selectedOrigin &&
    originAllowed && (
      <SheetSection
        title="Benefícios da origem"
        description={
          maxBenefits === 1
            ? "Escolha um benefício entre as opções concedidas pela origem (adolescente)."
            : "Escolha dois benefícios entre as opções concedidas pela origem."
        }
      >
        {draft.originId === "amnesiac" ? (
          <SheetFieldGrid>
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
            <PowerChoiceList
              label="Poder geral definido pelo mestre"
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
            <SheetHelper>
              O Amnésico recebe Lembranças Graduais automaticamente.
            </SheetHelper>
          </SheetFieldGrid>
        ) : (
          <>
            <SheetFieldGrid>
              <div>
                <h3>Perícias da origem</h3>
                <SkillToggleList
                  character={character}
                  source="originSkills"
                  allowedCraftIds={selectedOrigin.specializations}
                  name="Perícias da origem"
                  options={selectedOrigin.skills.map((id) => ({
                    id,
                    name: getSkillName(id),
                  }))}
                  selected={draft.originSkills}
                  disabledIds={getUnavailableSkillIds("originSkills")}
                  maxSelection={
                    maxBenefits -
                    draft.originPowers.length -
                    Number(Boolean(draft.originSpecialSelections.combatPower)) -
                    Number(Boolean(draft.originSpecialSelections.tormentaPower))
                  }
                  onToggle={(id) => actions.changeArray("originSkills", id)}
                />
              </div>
              <div>
                <h3>Poderes da origem</h3>
                <ToggleList
                  name="Poderes da origem"
                  powerInfo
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
                    maxBenefits -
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
            </SheetFieldGrid>

            {selectedOrigin.specialChoices?.includes("one-combat-power") && (
              <PowerChoiceList
                label="Poder de combate adicional (escolha especial)"
                name="Poder de combate adicional da origem"
                options={getPowerOptions(
                  powerOptions.filter((power) => power.category === "combat"),
                  "combatPower",
                )}
                selected={draft.originSpecialSelections.combatPower || ""}
                disabled={
                  !draft.originSpecialSelections.combatPower &&
                  originBenefitCount >= maxBenefits
                }
                onChange={(id) =>
                  actions.setNested(
                    "originSpecialSelections",
                    "combatPower",
                    id,
                  )
                }
                emptyLabel="Selecione um poder"
              />
            )}
            {selectedOrigin.specialChoices?.includes("one-tormenta-power") && (
              <PowerChoiceList
                label="Poder da Tormenta adicional (escolha especial)"
                name="Poder da Tormenta adicional da origem"
                options={getPowerOptions(tormentaPowerOptions, "tormentaPower")}
                selected={draft.originSpecialSelections.tormentaPower || ""}
                disabled={
                  !draft.originSpecialSelections.tormentaPower &&
                  originBenefitCount >= maxBenefits
                }
                onChange={(id) =>
                  actions.setNested(
                    "originSpecialSelections",
                    "tormentaPower",
                    id,
                  )
                }
                emptyLabel="Selecione um poder"
              />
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
      </SheetSection>
    )
  );
}

export default OriginSection;

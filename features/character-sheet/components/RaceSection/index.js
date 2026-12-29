import FieldError from "@/components/FieldError";
import SelectField from "@/components/SelectField";
import CraftPicker from "@/features/character-sheet/components/CraftPicker";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import RaceChoiceField from "@/features/character-sheet/components/RaceChoiceField";
import SkillToggleList from "@/features/character-sheet/components/SkillToggleList";
import SuraggelHeritageFields from "@/features/character-sheet/components/SuraggelHeritageFields";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import {
  powerOptions,
  skillOptions,
  tormentaPowerOptions,
} from "@/features/character-sheet/lib/creation-view.js";
import { getRaceModifierSlots } from "@/features/character-sheet/lib/rules/attributes.js";
import { resolveRaceVariant } from "@/features/character-sheet/lib/rules/data/races.js";
import { getRaceBonusSkillCount } from "@/features/character-sheet/lib/rules/choices.js";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.js";

import {
  SheetFieldGrid,
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

function SubSectionOpenRace({ slots, assignments, onChange, error }) {
  return (
    <SheetSubSection>
      <h3>Modificadores raciais abertos</h3>
      <SheetHelper>
        Aplique cada modificador de atributo da raça no atributo que quiser, no
        máximo um por atributo.
      </SheetHelper>
      <SheetFieldGrid>
        {slots.map((modifier, index) => (
          <SelectField
            key={`${index}-${modifier}`}
            label={`Modificador ${modifier > 0 ? "+" : "–"}${Math.abs(modifier)}`}
            value={assignments[index]}
            onChange={(event) => onChange(index, event.target.value)}
          >
            <option value="">Selecione o atributo</option>
            {ATTRIBUTE_IDS.map((attribute) => (
              <option
                key={attribute}
                value={attribute}
                disabled={
                  assignments[index] !== attribute &&
                  assignments.includes(attribute)
                }
              >
                {ATTRIBUTE_LABELS[attribute]}
              </option>
            ))}
          </SelectField>
        ))}
      </SheetFieldGrid>
      <FieldError id="open-race-error">{error}</FieldError>
    </SheetSubSection>
  );
}

function RaceSection({ character }) {
  const { draft, actions, view, validation, getFieldErrors, selectedRace } =
    character;
  const { getUnavailableSkillIds, getPowerOptions, raceChoiceFields } = view;
  // Chassi de bronze (golem) dá +1 em dois atributos à escolha.
  const flexibleRace = draft.raceId
    ? resolveRaceVariant(draft.raceId, draft.raceSelections)
    : null;
  const trainedSkillIds = new Set(validation.trainedSkills || []);
  const racialSkillCount = getRaceBonusSkillCount(
    draft.raceId,
    draft.raceSelections,
  );
  // O bônus da Deformidade não treina: perícias que exigem treinamento só
  // aparecem liberadas se o personagem já for treinado nelas.
  const deformityOptions = skillOptions.map((skill) =>
    skill.trainedOnly && !trainedSkillIds.has(skill.id)
      ? { ...skill, disabledReason: "Exige treinamento." }
      : skill,
  );

  // Raças abertas: cada modificador fixo da raça vai para um atributo à escolha.
  const openSlots = draft.openRaces
    ? getRaceModifierSlots(draft.raceId, draft.raceSelections)
    : [];
  const openAssignments = openSlots.map(
    (_, index) => draft.openRaceAttributes?.[index] || "",
  );

  return (
    <>
      {openSlots.length > 0 && (
        <SubSectionOpenRace
          slots={openSlots}
          assignments={openAssignments}
          onChange={(index, attribute) => {
            const next = [...openAssignments];

            next[index] = attribute;
            actions.set("openRaceAttributes", next);
          }}
          error={getFieldErrors("modificadores raciais abertos").join(" ")}
        />
      )}

      {flexibleRace?.flexibleBonuses && (
        <SheetSubSection>
          <h3>Bônus flexíveis de atributo</h3>
          <SheetHelper>
            {flexibleRace.flexibleBonuses.allowSingleDouble
              ? `Escolha ${flexibleRace.flexibleBonuses.count} atributos diferentes para receber +1 ou 1 atributo para receber +2.`
              : `Escolha ${flexibleRace.flexibleBonuses.count} atributos diferentes para receber +1.`}
          </SheetHelper>
          <ToggleList
            name="Atributos flexíveis"
            options={flexibleRace.flexibleBonuses.allowedAttributes.map(
              (id) => ({ id, name: ATTRIBUTE_LABELS[id] }),
            )}
            selected={draft.flexibleAttributes}
            maxSelection={flexibleRace.flexibleBonuses.count}
            onToggle={(id) => actions.changeArray("flexibleAttributes", id)}
          />
          <FieldError id="flexible-attributes-error">
            {getFieldErrors("bônus racial", "atributos escolhidos").join(" ")}
          </FieldError>
        </SheetSubSection>
      )}

      {draft.raceId === "human" && (
        <SheetSubSection>
          <h3>Versátil</h3>
          <SheetHelper>
            Escolha duas perícias ou uma perícia e um poder geral.
          </SheetHelper>
          <SkillToggleList
            character={character}
            source="versatilitySkills"

            name="Perícias de Versátil"
            options={skillOptions}
            selected={draft.versatilitySkills}
            disabledIds={getUnavailableSkillIds("versatilitySkills")}
            maxSelection={draft.versatilityPower ? 1 : 2}
            onToggle={(id) => actions.changeArray("versatilitySkills", id)}
          />
          <PowerChoiceList
            label="Trocar uma perícia por poder geral (opcional)"
            name="Poder geral de Versátil"
            options={getPowerOptions(powerOptions, "versatilityPower")}
            selected={draft.versatilityPower}
            onChange={(id) => actions.set("versatilityPower", id)}
            disabled={draft.versatilitySkills.length >= 2}
          />
        </SheetSubSection>
      )}

      {draft.raceId === "lefou" && (
        <SheetSubSection>
          <h3>Deformidade</h3>
          <SheetHelper>
            Escolha duas perícias ou troque um bônus por um poder da Tormenta.
          </SheetHelper>
          <SkillToggleList
            character={character}
            source="deformitySkills"

            name="Perícias da Deformidade"
            options={deformityOptions}
            selected={draft.deformitySkills}
            maxSelection={draft.deformityPower ? 1 : 2}
            onToggle={(id) => actions.changeArray("deformitySkills", id)}
          />
          <PowerChoiceList
            label="Trocar um bônus por poder da Tormenta (opcional)"
            name="Poder da Tormenta de Deformidade"
            options={getPowerOptions(tormentaPowerOptions, "deformityPower")}
            selected={draft.deformityPower}
            onChange={(id) => actions.set("deformityPower", id)}
            disabled={draft.deformitySkills.length >= 2}
          />
        </SheetSubSection>
      )}

      {draft.raceId === "kliren" && (
        <SheetSubSection>
          <h3>Vanguardista</h3>
          <SheetHelper>
            Escolha uma especialização de Ofício para receber +2 nos testes
            dessa especialidade.
          </SheetHelper>
          <CraftPicker
            character={character}
            blockUsed={false}
            label="Especialização de Ofício"
            value={draft.raceSelections.vanguardCraftSpecialization || ""}
            onChange={(id) =>
              actions.setNested(
                "raceSelections",
                "vanguardCraftSpecialization",
                id,
              )
            }
          />
          <FieldError id="kliren-craft-specialization-error">
            {getFieldErrors("especialização de ofício para vanguardista").join(
              " ",
            )}
          </FieldError>
        </SheetSubSection>
      )}

      {racialSkillCount > 0 && (
        <SheetSubSection>
          <h3>Perícia adicional da raça</h3>
          <SheetHelper>
            Esta raça concede {racialSkillCount} perícia(s) treinada(s)
            adicional(is).
          </SheetHelper>
          <SkillToggleList
            character={character}
            source="racialSkills"

            name="Perícias adicionais da raça"
            options={
              selectedRace.traits.bonusTrainedSkillOptions
                ? skillOptions.filter(({ id }) =>
                    selectedRace.traits.bonusTrainedSkillOptions.includes(id),
                  )
                : skillOptions
            }
            selected={draft.racialSkills}
            disabledIds={getUnavailableSkillIds("racialSkills")}
            maxSelection={racialSkillCount}
            onToggle={(id) => actions.changeArray("racialSkills", id)}
          />
          <FieldError id="racial-skills-error">
            {getFieldErrors(
              "perícia(s) adicional(is) concedida(s)",
              "perícias raciais",
            ).join(" ")}
          </FieldError>
        </SheetSubSection>
      )}

      {raceChoiceFields.length > 0 && (
        <SheetSubSection>
          <h3>Escolhas raciais</h3>
          <SheetFieldGrid>
            {raceChoiceFields.map(([choiceId, values]) => (
              <RaceChoiceField
                key={choiceId}
                character={character}
                choiceId={choiceId}
                allowedValues={values}
              />
            ))}
          </SheetFieldGrid>
        </SheetSubSection>
      )}
      <SuraggelHeritageFields character={character} />
      <FieldError id="race-choices-error">
        {getFieldErrors(
          "memória póstuma",
          "tatuagem mística",
          "poder geral válido",
          "habilidade racial",
          "perícias escolhidas",
          "magias escolhidas",
          "ao trocar uma perícia",
          "poder(es) selecionado(s) mais de uma vez",
          "herança",
        ).join(" ")}
      </FieldError>
    </>
  );
}

export default RaceSection;

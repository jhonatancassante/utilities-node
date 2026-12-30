import SelectField from "@/components/SelectField";
import CraftPicker from "@/features/character-sheet/components/CraftPicker";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import RaceChoiceField from "@/features/character-sheet/components/RaceChoiceField";
import SkillToggleList from "@/features/character-sheet/components/SkillToggleList";
import SuraggelHeritageFields from "@/features/character-sheet/components/SuraggelHeritageFields";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  powerOptions,
  skillOptions,
  tormentaPowerOptions,
} from "@/features/character-sheet/lib/creation-view.ts";
import { getRaceModifierSlots } from "@/features/character-sheet/lib/rules/attributes.ts";
import { resolveRaceVariant } from "@/features/character-sheet/lib/rules/data/races.ts";
import { getRaceBonusSkillCount } from "@/features/character-sheet/lib/rules/choices.ts";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.ts";

import {
  SheetFieldGrid,
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

type SubSectionOpenRaceProps = {
  slots: number[];
  assignments: string[];
  onChange: (index: number, attribute: string) => void;
  error?: string;
};

function SubSectionOpenRace({
  slots,
  assignments,
  onChange,
  error,
}: SubSectionOpenRaceProps) {
  return (
    <SheetSubSection
      label="Modificadores raciais abertos"
      error={error}
      errorId="open-race-error"
    >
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
    </SheetSubSection>
  );
}

function RaceSection({ character }: { character: CharacterCreation }) {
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
  // Sem bônus flexíveis nem vagas abertas, o modificador depende de uma escolha
  // da raça (a linhagem do suraggel).
  const raceChoicesError = getFieldErrors(
    "raceChoices",
    ...(flexibleRace?.flexibleBonuses || openSlots.length > 0
      ? []
      : ["raceAttributes"]),
  ).join(" ");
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
          error={getFieldErrors("raceAttributes").join(" ")}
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
            error={getFieldErrors("raceAttributes").join(" ")}
            errorId="flexible-attributes-error"
            options={flexibleRace.flexibleBonuses.allowedAttributes.map(
              (id) => ({ id, name: ATTRIBUTE_LABELS[id] }),
            )}
            selected={draft.flexibleAttributes}
            maxSelection={flexibleRace.flexibleBonuses.count}
            onToggle={(id) => actions.changeArray("flexibleAttributes", id)}
          />
        </SheetSubSection>
      )}

      {draft.raceId === "human" && (
        <SheetSubSection
          label="Versátil"
          error={getFieldErrors("versatility").join(" ")}
          errorId="versatility-error"
        >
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
        <SheetSubSection
          label="Deformidade"
          error={getFieldErrors("deformity").join(" ")}
          errorId="deformity-error"
        >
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
            error={getFieldErrors("vanguardCraft").join(" ")}
            errorId="kliren-craft-specialization-error"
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
            error={getFieldErrors("racialSkills").join(" ")}
            errorId="racial-skills-error"
            options={
              selectedRace!.traits!.bonusTrainedSkillOptions
                ? skillOptions.filter(({ id }) =>
                    selectedRace!.traits!.bonusTrainedSkillOptions!.includes(
                      id,
                    ),
                  )
                : skillOptions
            }
            selected={draft.racialSkills}
            disabledIds={getUnavailableSkillIds("racialSkills")}
            maxSelection={racialSkillCount}
            onToggle={(id) => actions.changeArray("racialSkills", id)}
          />
        </SheetSubSection>
      )}

      {(raceChoiceFields.length > 0 || raceChoicesError) && (
        <SheetSubSection
          label="Escolhas raciais"
          error={raceChoicesError}
          errorId="race-choices-error"
        >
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
          <SuraggelHeritageFields character={character} />
        </SheetSubSection>
      )}
    </>
  );
}

export default RaceSection;

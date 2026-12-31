import CraftPicker from "@/features/character-sheet/components/CraftPicker";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import RaceChoiceField from "@/features/character-sheet/components/RaceChoiceField";
import SkillToggleList from "@/features/character-sheet/components/SkillToggleList";
import SuraggelHeritageFields from "@/features/character-sheet/components/SuraggelHeritageFields";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  powerOptions,
  skillOptions,
  tormentaPowerOptions,
} from "@/features/character-sheet/lib/creation-view.ts";
import { getRaceBonusSkillCount } from "@/features/character-sheet/lib/rules/choices.ts";

import {
  SheetFieldGrid,
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

function RaceSection({ character }: { character: CharacterCreation }) {
  const { draft, actions, view, validation, getFieldErrors, selectedRace } =
    character;
  const { getUnavailableSkillIds, getPowerOptions, raceChoiceFields } = view;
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

  return (
    <>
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

      {raceChoiceFields.length > 0 && (
        <SheetSubSection
          label="Escolhas raciais"
          error={getFieldErrors("raceChoices").join(" ")}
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

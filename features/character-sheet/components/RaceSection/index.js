import FieldError from "@/components/FieldError";
import TextField from "@/components/TextField";
import CraftSpecializationField from "@/features/character-sheet/components/CraftSpecializationField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import RaceChoiceField from "@/features/character-sheet/components/RaceChoiceField";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import {
  powerOptions,
  skillOptions,
  tormentaPowerOptions,
} from "@/features/character-sheet/lib/creation-view.js";
import { ATTRIBUTE_LABELS } from "@/features/character-sheet/lib/rules/constants.js";

import styles from "@/features/character-sheet/components/CharacterCreator/CharacterCreator.module.css";

function RaceSection({ character }) {
  const { draft, actions, view, getFieldErrors, selectedRace } = character;
  const { getUnavailableSkillIds, getPowerOptions, raceChoiceFields } = view;

  return (
    <>
      {selectedRace?.flexibleBonuses && (
        <div className={styles.subsection}>
          <h3>Bônus flexíveis de atributo</h3>
          <p className={styles.helper}>
            Escolha {selectedRace.flexibleBonuses.count} atributos diferentes
            para receber +1.
          </p>
          <ToggleList
            name="Atributos flexíveis"
            options={selectedRace.flexibleBonuses.allowedAttributes.map(
              (id) => ({ id, name: ATTRIBUTE_LABELS[id] }),
            )}
            selected={draft.flexibleAttributes}
            maxSelection={selectedRace.flexibleBonuses.count}
            onToggle={(id) => actions.changeArray("flexibleAttributes", id)}
          />
          <FieldError id="flexible-attributes-error">
            {getFieldErrors("bônus racial", "atributos escolhidos").join(" ")}
          </FieldError>
        </div>
      )}

      {draft.raceId === "human" && (
        <div className={styles.subsection}>
          <h3>Versátil</h3>
          <p className={styles.helper}>
            Escolha duas perícias ou uma perícia e um poder geral.
          </p>
          <ToggleList
            name="Perícias de Versátil"
            options={skillOptions}
            selected={draft.versatilitySkills}
            disabledIds={getUnavailableSkillIds("versatilitySkills")}
            maxSelection={draft.versatilityPower ? 1 : 2}
            onToggle={(id) => actions.changeArray("versatilitySkills", id)}
          />
          {
            <CraftSpecializationField
              character={character}
              source={"versatilitySkills"}
              selected={draft.versatilitySkills}
            />
          }
          <div className={styles.field}>
            <span>Trocar uma perícia por poder geral (opcional)</span>
            <PowerChoiceList
              name="Poder geral de Versátil"
              options={getPowerOptions(powerOptions, "versatilityPower")}
              selected={draft.versatilityPower}
              onChange={(id) => actions.set("versatilityPower", id)}
              disabled={draft.versatilitySkills.length >= 2}
            />
          </div>
        </div>
      )}

      {draft.raceId === "lefou" && (
        <div className={styles.subsection}>
          <h3>Deformidade</h3>
          <p className={styles.helper}>
            Escolha duas perícias ou troque um bônus por um poder da Tormenta.
          </p>
          <ToggleList
            name="Perícias da Deformidade"
            options={skillOptions}
            selected={draft.deformitySkills}
            disabledIds={getUnavailableSkillIds("deformitySkills")}
            maxSelection={draft.deformityPower ? 1 : 2}
            onToggle={(id) => actions.changeArray("deformitySkills", id)}
          />
          {
            <CraftSpecializationField
              character={character}
              source={"deformitySkills"}
              selected={draft.deformitySkills}
            />
          }
          <div className={styles.field}>
            <span>Trocar um bônus por poder da Tormenta (opcional)</span>
            <PowerChoiceList
              name="Poder da Tormenta de Deformidade"
              options={getPowerOptions(tormentaPowerOptions, "deformityPower")}
              selected={draft.deformityPower}
              onChange={(id) => actions.set("deformityPower", id)}
              disabled={draft.deformitySkills.length >= 2}
            />
          </div>
        </div>
      )}

      {draft.raceId === "kliren" && (
        <div className={styles.subsection}>
          <h3>Vanguardista</h3>
          <p className={styles.helper}>
            Escolha uma especialização de Ofício para receber +2 nos testes
            dessa especialidade.
          </p>
          <TextField
            label="Especialização de Ofício"
            value={draft.raceSelections.vanguardCraftSpecialization || ""}
            onChange={(event) =>
              actions.setNested(
                "raceSelections",
                "vanguardCraftSpecialization",
                event.target.value,
              )
            }
            placeholder="Ex.: Armeiro, Alquimista, Mineiro..."
            maxLength={60}
          />
          <FieldError id="kliren-craft-specialization-error">
            {getFieldErrors("especialização de ofício para vanguardista").join(
              " ",
            )}
          </FieldError>
        </div>
      )}

      {(selectedRace?.traits?.bonusTrainedSkillCount || 0) > 0 && (
        <div className={styles.subsection}>
          <h3>Perícia adicional da raça</h3>
          <p className={styles.helper}>
            Esta raça concede {selectedRace.traits.bonusTrainedSkillCount}{" "}
            perícia(s) treinada(s) adicional(is).
          </p>
          <ToggleList
            name="Perícias adicionais da raça"
            options={skillOptions}
            selected={draft.racialSkills}
            disabledIds={getUnavailableSkillIds("racialSkills")}
            maxSelection={selectedRace.traits.bonusTrainedSkillCount}
            onToggle={(id) => actions.changeArray("racialSkills", id)}
          />
          {
            <CraftSpecializationField
              character={character}
              source={"racialSkills"}
              selected={draft.racialSkills}
            />
          }
          <FieldError id="racial-skills-error">
            {getFieldErrors(
              "perícia(s) adicional(is) concedida(s)",
              "perícias raciais",
            ).join(" ")}
          </FieldError>
        </div>
      )}

      {raceChoiceFields.length > 0 && (
        <div className={styles.subsection}>
          <h3>Escolhas raciais</h3>
          <div className={styles.fieldGrid}>
            {raceChoiceFields.map(([choiceId, values]) => (
              <RaceChoiceField
                key={choiceId}
                character={character}
                choiceId={choiceId}
                allowedValues={values}
              />
            ))}
          </div>
        </div>
      )}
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
        ).join(" ")}
      </FieldError>
    </>
  );
}

export default RaceSection;

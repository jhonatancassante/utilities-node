import SelectField from "@/components/SelectField";
import CraftSpecializationField from "@/features/character-sheet/components/CraftSpecializationField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import {
  powerOptions,
  skillOptions,
} from "@/features/character-sheet/lib/creation-view.js";
import {
  getRaceChoiceLabel,
  getRaceChoiceValueLabel,
} from "@/features/character-sheet/lib/labels.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

import styles from "@/features/character-sheet/components/CharacterCreator/CharacterCreator.module.css";

function RaceChoiceField({ character, choiceId, allowedValues }) {
  const { draft, actions } = character;
  const { getUnavailableSkillIds, getPowerOptions } = character.view;
  if (choiceId === "posthumousMemory") {
    const selected = draft.raceSelections.posthumousMemory || {};
    return (
      <div className={styles.fieldGrid} key={choiceId}>
        <SelectField
          label="Memória Póstuma"
          value={selected.type || ""}
          onChange={(event) =>
            actions.setNested("raceSelections", choiceId, {
              type: event.target.value,
            })
          }
        >
          <option value="">Selecione o benefício</option>
          <option value="trained-skill">Perícia treinada</option>
          <option value="general-power">Poder geral</option>
          <option value="humanoid-race-feature">
            Habilidade de raça humanoide
          </option>
        </SelectField>
        {selected.type === "trained-skill" && (
          <>
            <SelectField
              label="Perícia"
              value={selected.id || ""}
              onChange={(event) =>
                actions.setNested("raceSelections", choiceId, {
                  ...selected,
                  id: event.target.value,
                })
              }
            >
              <option value="">Selecione</option>
              {skillOptions.map((skill) => (
                <option
                  value={skill.id}
                  key={skill.id}
                  disabled={getUnavailableSkillIds("posthumousMemory").includes(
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
                source={"posthumousMemory"}
                selected={
                  selected.type === "trained-skill" ? [selected.id] : []
                }
              />
            }
          </>
        )}
        {selected.type === "general-power" && (
          <div className={styles.field}>
            <span>Poder geral</span>
            <PowerChoiceList
              name="Poder geral da Memória Póstuma"
              options={getPowerOptions(powerOptions, "posthumousMemoryPower")}
              selected={selected.id || ""}
              onChange={(id) =>
                actions.setNested("raceSelections", choiceId, {
                  ...selected,
                  id,
                })
              }
              emptyLabel="Selecione um poder"
            />
          </div>
        )}
        {selected.type === "humanoid-race-feature" && (
          <SelectField
            label="Raça humanoide"
            value={selected.raceId || ""}
            onChange={(event) =>
              actions.setNested("raceSelections", choiceId, {
                ...selected,
                raceId: event.target.value,
              })
            }
          >
            <option value="">Selecione</option>
            {Object.values(races)
              .filter((race) => race.id !== "golem" && race.id !== "osteon")
              .map((race) => (
                <option value={race.id} key={race.id}>
                  {race.name}
                </option>
              ))}
          </SelectField>
        )}
      </div>
    );
  }

  if (choiceId === "mysticTattoo") {
    return (
      <SelectField
        label="Tatuagem Mística — magia de 1º círculo"
        key={choiceId}
        value={draft.raceSelections[choiceId] || ""}
        onChange={(event) =>
          actions.setNested("raceSelections", choiceId, event.target.value)
        }
      >
        <option value="">Selecione uma magia</option>
        {spells
          .filter((spell) => spell.circle === 1)
          .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
          .map((spell) => (
            <option value={spell.id} key={spell.id}>
              {spell.name}
            </option>
          ))}
      </SelectField>
    );
  }

  if (choiceId === "generalPower") {
    return (
      <div className={styles.field} key={choiceId}>
        <span>Propósito de Criação — poder geral</span>
        <PowerChoiceList
          name="Poder geral de Propósito de Criação"
          options={getPowerOptions(powerOptions, "generalPower")}
          selected={draft.raceSelections[choiceId] || ""}
          onChange={(id) => actions.setNested("raceSelections", choiceId, id)}
          emptyLabel="Selecione um poder"
        />
      </div>
    );
  }

  if (Array.isArray(allowedValues)) {
    const isPair = ["songOfTheSeas", "faerieMagic"].includes(choiceId);
    if (isPair) {
      return (
        <div className={styles.fieldGrid} key={choiceId}>
          {[0, 1].map((index) => (
            <SelectField
              label={
                <>
                  {getRaceChoiceLabel(choiceId)} — magia {index + 1}
                </>
              }
              key={index}
              value={(draft.raceSelections[choiceId] || [])[index] || ""}
              onChange={(event) => {
                const current = [...(draft.raceSelections[choiceId] || [])];
                current[index] = event.target.value;
                actions.setNested("raceSelections", choiceId, current);
              }}
            >
              <option value="">Selecione</option>
              {allowedValues.map((value) => (
                <option value={value} key={value}>
                  {getRaceChoiceValueLabel(value)}
                </option>
              ))}
            </SelectField>
          ))}
        </div>
      );
    }

    return (
      <SelectField
        label={getRaceChoiceLabel(choiceId)}
        key={choiceId}
        value={draft.raceSelections[choiceId] || ""}
        onChange={(event) =>
          actions.setNested("raceSelections", choiceId, event.target.value)
        }
      >
        <option value="">Selecione</option>
        {allowedValues.map((value) => (
          <option value={value} key={value}>
            {getRaceChoiceValueLabel(value)}
          </option>
        ))}
      </SelectField>
    );
  }

  return null;
}

export default RaceChoiceField;

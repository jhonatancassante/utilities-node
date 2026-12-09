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
import {
  PAIR_RACE_CHOICES,
  SPELL_PAIR_RACE_CHOICES,
} from "@/features/character-sheet/lib/rules/choices.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

import { SheetFieldGrid } from "@/features/character-sheet/components/SheetSection";

function RaceChoiceField({ character, choiceId, allowedValues }) {
  const { draft, actions } = character;
  const { getUnavailableSkillIds, getPowerOptions } = character.view;
  if (choiceId === "posthumousMemory") {
    const selected = draft.raceSelections.posthumousMemory || {};
    return (
      <SheetFieldGrid key={choiceId}>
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
          <PowerChoiceList
            label="Poder geral"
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
      </SheetFieldGrid>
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
      <PowerChoiceList
        key={choiceId}
        label={`${races[character.draft.raceId]?.choices?.generalPower?.label || "Propósito de Criação"} — poder geral`}
        name={`Poder geral de ${races[character.draft.raceId]?.choices?.generalPower?.label || "Propósito de Criação"}`}
        options={getPowerOptions(powerOptions, "generalPower")}
        selected={draft.raceSelections[choiceId] || ""}
        onChange={(id) => actions.setNested("raceSelections", choiceId, id)}
        emptyLabel="Selecione um poder"
      />
    );
  }

  if (Array.isArray(allowedValues)) {
    const isPair = PAIR_RACE_CHOICES.includes(choiceId);
    if (isPair) {
      return (
        <SheetFieldGrid key={choiceId}>
          {[0, 1].map((index) => (
            <SelectField
              label={
                <>
                  {getRaceChoiceLabel(choiceId)} —{" "}
                  {SPELL_PAIR_RACE_CHOICES.includes(choiceId)
                    ? "magia"
                    : "opção"}{" "}
                  {index + 1}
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
        </SheetFieldGrid>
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

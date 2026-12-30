"use client";

import { Fragment } from "react";

import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import SelectField from "@/components/SelectField";
import CraftSpecializationField from "@/features/character-sheet/components/CraftSpecializationField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import RacePowerOptionFields from "@/features/character-sheet/components/RacePowerOptionFields";
import type { CreationView } from "@/features/character-sheet/lib/creation-view.ts";
import {
  powerOptions,
  skillOptions,
} from "@/features/character-sheet/lib/creation-view.ts";
import {
  getFeatureLabel,
  getRaceChoiceLabel,
  getRaceChoiceValueLabel,
} from "@/features/character-sheet/lib/labels.ts";
import {
  getRaceChoiceCount,
  isPosthumousMemoryRace,
  SPELL_PAIR_RACE_CHOICES,
} from "@/features/character-sheet/lib/rules/choices.ts";
import {
  racePowers,
  type RacePower,
} from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import { getRacePowerMissingRequirements } from "@/features/character-sheet/lib/rules/race-powers.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";

import { SheetFieldGrid } from "@/features/character-sheet/components/SheetSection";

type RaceChoiceFieldProps = {
  character: CharacterCreation;
  choiceId: string;
  // Lista de opções ou regra da escolha (magia sagrada, por exemplo).
  allowedValues: CreationView["raceChoiceFields"][number][1];
};

// Escolhas opcionais do golem desperto: sem escolher, vale o golem do Livro Base.
const GOLEM_VARIANT_CHOICES: readonly string[] = Object.freeze([
  "chassis",
  "golemSize",
  "energySource",
]);

const DEFAULT_OPTION_LABELS: Readonly<Record<string, string>> = Object.freeze({
  chassis: "Padrão (Ferro)",
  golemSize: "Padrão (Médio)",
  energySource: "Padrão (Elemental)",
  heritage: "Nenhuma (manter Luz Sagrada / Sombra Profana)",
});

function RaceChoiceField({
  character,
  choiceId,
  allowedValues,
}: RaceChoiceFieldProps) {
  const { draft, actions } = character;
  const { enabledSources } = useSourceFilter();
  const { getUnavailableSkillIds, getPowerOptions } = character.view;

  // Poderes de raça escolhidos aqui (maravilha, bênção, talento) podem pedir
  // informações extras (perícia, magia, opção).
  const isTierChoice = races[draft.raceId]?.tierPowerChoice === choiceId;
  const chosenPowers = isTierChoice
    ? ([(draft.raceSelections[choiceId] as string | string[] | undefined) || []]
        .flat()
        .map((id) => racePowers[id])
        .filter((power) => power?.options) as RacePower[])
    : [];
  const powerOptionFields = chosenPowers.map((power) => (
    <RacePowerOptionFields
      key={power.id}
      power={power}
      options={draft.raceSelections.powerOptions?.[power.id]}
      trainedSkillIds={character.validation?.trainedSkills || []}
      classIds={[draft.classId]}
      onChange={(key, value) => {
        const current = draft.raceSelections.powerOptions || {};
        actions.setNested("raceSelections", "powerOptions", {
          ...current,
          [power.id]: { ...current[power.id], [key]: value },
        });
      }}
    />
  ));
  const optionSuffix = (value: string) => {
    const missing = racePowers[value]
      ? getRacePowerMissingRequirements(racePowers[value], {
          ownedIds: [],
          energySource: draft.raceSelections.energySource,
        })
      : [];

    return missing.length > 0 ? ` (exige ${missing.join(", ")})` : "";
  };
  // Com o livro desligado no filtro, as escolhas de golem desperto somem
  // (a menos que já estejam escolhidas).
  const variantSource = races[draft.raceId]?.variants?.source;
  if (
    GOLEM_VARIANT_CHOICES.includes(choiceId) &&
    variantSource &&
    !enabledSources.includes(variantSource) &&
    !draft.raceSelections[choiceId]
  ) {
    return null;
  }

  if (choiceId === "posthumousMemory") {
    const selected = draft.raceSelections.posthumousMemory || {};
    const memoryRace = races[selected.raceId || ""];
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
            <CraftSpecializationField
              character={character}
              source={"posthumousMemory"}
              selected={selected.type === "trained-skill" ? [selected.id] : []}
            />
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
          <>
            <SelectField
              label="Raça humanoide"
              value={selected.raceId || ""}
              onChange={(event) =>
                actions.setNested("raceSelections", choiceId, {
                  type: selected.type,
                  raceId: event.target.value,
                })
              }
            >
              <option value="">Selecione</option>
              {Object.values(races)
                .filter((race) => isPosthumousMemoryRace(race.id))
                .map((race) => (
                  <option value={race.id} key={race.id}>
                    {race.name}
                  </option>
                ))}
            </SelectField>
            {memoryRace && (
              <SelectField
                label="Habilidade"
                value={selected.featureId || ""}
                onChange={(event) =>
                  actions.setNested("raceSelections", choiceId, {
                    ...selected,
                    featureId: event.target.value,
                  })
                }
              >
                <option value="">Selecione</option>
                {memoryRace.features?.map((featureId) => (
                  <option value={featureId} key={featureId}>
                    {getFeatureLabel(featureId)}
                  </option>
                ))}
              </SelectField>
            )}
          </>
        )}
      </SheetFieldGrid>
    );
  }

  if (choiceId === "sacredSpell") {
    return (
      <SelectField
        label="Fonte de Energia sagrada — magia divina de 1º círculo"
        key={choiceId}
        value={(draft.raceSelections[choiceId] as string) || ""}
        onChange={(event) =>
          actions.setNested("raceSelections", choiceId, event.target.value)
        }
      >
        <option value="">Selecione uma magia</option>
        {spells
          .filter(
            (spell) =>
              spell.circle === (allowedValues as { circle: number }).circle &&
              spell.type === (allowedValues as { type: string }).type,
          )
          .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
          .map((spell) => (
            <option value={spell.id} key={spell.id}>
              {spell.name}
            </option>
          ))}
      </SelectField>
    );
  }

  if (choiceId === "mysticTattoo") {
    return (
      <SelectField
        label="Tatuagem Mística — magia de 1º círculo"
        key={choiceId}
        value={(draft.raceSelections[choiceId] as string) || ""}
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
        selected={(draft.raceSelections[choiceId] as string) || ""}
        onChange={(id) => actions.setNested("raceSelections", choiceId, id)}
        emptyLabel="Selecione um poder"
      />
    );
  }

  if (Array.isArray(allowedValues)) {
    const choiceCount = getRaceChoiceCount(choiceId);
    if (choiceCount > 1) {
      return (
        <Fragment key={choiceId}>
          <SheetFieldGrid>
            {Array.from({ length: choiceCount }, (_, index) => index).map(
              (index) => (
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
                  value={
                    ((draft.raceSelections[choiceId] as string[]) || [])[
                      index
                    ] || ""
                  }
                  onChange={(event) => {
                    const current = [
                      ...((draft.raceSelections[choiceId] as string[]) || []),
                    ];
                    current[index] = event.target.value;
                    actions.setNested("raceSelections", choiceId, current);
                  }}
                >
                  <option value="">Selecione</option>
                  {allowedValues.map((value: string) => (
                    <option value={value} key={value}>
                      {getRaceChoiceValueLabel(value)}
                    </option>
                  ))}
                </SelectField>
              ),
            )}
          </SheetFieldGrid>
          {powerOptionFields}
        </Fragment>
      );
    }

    return (
      <Fragment key={choiceId}>
        <SelectField
          label={getRaceChoiceLabel(choiceId)}
          value={(draft.raceSelections[choiceId] as string) || ""}
          onChange={(event) =>
            actions.setNested("raceSelections", choiceId, event.target.value)
          }
        >
          <option value="">
            {races[draft.raceId]?.optionalChoices?.includes(choiceId)
              ? DEFAULT_OPTION_LABELS[choiceId] || "Nenhuma"
              : "Selecione"}
          </option>
          {allowedValues.map((value: string) => (
            <option
              value={value}
              key={value}
              disabled={isTierChoice && optionSuffix(value) !== ""}
            >
              {getRaceChoiceValueLabel(value)}
              {isTierChoice ? optionSuffix(value) : ""}
            </option>
          ))}
        </SelectField>
        {powerOptionFields}
      </Fragment>
    );
  }

  return null;
}

export default RaceChoiceField;

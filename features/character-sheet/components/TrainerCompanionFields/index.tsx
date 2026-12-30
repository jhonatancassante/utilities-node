import SelectField from "@/components/SelectField";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import type { TrainerCompanionChoice } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import {
  trainerCompanionSizes,
  trainerCompanionSkillIds,
  trainerCompanionTricks,
  trainerCompanionTypes,
  trainerNaturalWeaponTypes,
  trainerSpiritEnergies,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/trainer.ts";
import {
  getTrainerTrickOptionChoices,
  getTrainerTrickSlots,
} from "@/features/character-sheet/lib/rules/trainer.ts";

// Truque escolhido e a opção que ele exige.
type TrainerTrick = { id?: string; option?: string };

type TrainerTrickSelectProps = {
  label: string;
  value?: TrainerTrick;
  onChange: (value: TrainerTrick) => void;
  error?: string;
};

type TrainerCompanionFieldsProps = {
  value?: TrainerCompanionChoice;
  onChange: (value: TrainerCompanionChoice) => void;
  trickCount?: number;
  title?: string;
};

const attributeLabels = {
  strength: "Força",
  dexterity: "Destreza",
  constitution: "Constituição",
  wisdom: "Sabedoria",
  charisma: "Carisma",
};

const trickList = Object.values(trainerCompanionTricks);

// Seleção de um truque e da escolha adicional que ele exige.
export function TrainerTrickSelect({
  label,
  value,
  onChange,
  error,
}: TrainerTrickSelectProps) {
  const trick = trainerCompanionTricks[value?.id as string];
  const choices = getTrainerTrickOptionChoices(trick);
  const [major = "", minor = ""] =
    trick?.option === "attributes" ? (value?.option || "").split("|") : [];

  return (
    <>
      <SelectField
        label={label}
        compact
        error={error}
        value={value?.id || ""}
        onChange={(event) => onChange({ id: event.target.value })}
      >
        <option value="">Selecione um truque</option>
        {trickList.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.name}
          </option>
        ))}
      </SelectField>
      {trick && <ProgressionNote>{trick.description}</ProgressionNote>}
      {choices.length > 0 && (
        <SelectField
          label={`Escolha de ${trick!.name}`}
          compact
          value={value?.option || ""}
          onChange={(event) =>
            onChange({ id: value!.id, option: event.target.value })
          }
        >
          <option value="">Selecione uma opção</option>
          {choices.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
      )}
      {trick?.option === "attributes" && (
        <>
          {(
            [
              ["+2 em", major, (next: string) => `${next}|${minor}`],
              ["+1 em", minor, (next: string) => `${major}|${next}`],
            ] as const
          ).map(([text, current, compose]) => (
            <SelectField
              key={text}
              label={`Condicionamento Especial: ${text}`}
              compact
              value={current}
              onChange={(event) =>
                onChange({ id: value!.id, option: compose(event.target.value) })
              }
            >
              <option value="">Selecione um atributo</option>
              {Object.entries(attributeLabels).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </SelectField>
          ))}
        </>
      )}
    </>
  );
}

// Definição de um melhor amigo: tipo, tamanho, arma natural, perícias e
// truques iniciais (Heróis de Arton, pp. 20–21).
function TrainerCompanionFields({
  value = {},
  onChange,
  trickCount,
  title,
}: TrainerCompanionFieldsProps) {
  const tricks = Array.from(
    { length: trickCount ?? getTrainerTrickSlots(1) },
    (_, index) => value.tricks?.[index] || {},
  );
  const update = (patch: TrainerCompanionChoice) =>
    onChange({ ...value, ...patch });
  const hasHumanoid = tricks.some(({ id }) => id === "humanoid");

  return (
    <>
      {title && <strong>{title}</strong>}
      <SelectField
        label="Tipo"
        compact
        value={value.type || ""}
        onChange={(event) => update({ type: event.target.value })}
      >
        <option value="">Selecione o tipo</option>
        {Object.values(trainerCompanionTypes).map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </SelectField>
      {value.type && (
        <ProgressionNote>
          {trainerCompanionTypes[value.type]?.description}
        </ProgressionNote>
      )}
      <SelectField
        label="Tamanho"
        compact
        value={value.size || ""}
        onChange={(event) => update({ size: event.target.value })}
      >
        <option value="">Selecione o tamanho</option>
        {Object.values(trainerCompanionSizes).map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </SelectField>
      {!hasHumanoid && (
        <SelectField
          label="Dano da arma natural (1d8)"
          compact
          value={value.weaponType || ""}
          onChange={(event) => update({ weaponType: event.target.value })}
        >
          <option value="">Selecione o tipo de dano</option>
          {Object.entries(trainerNaturalWeaponTypes).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
      )}
      {value.type === "spirit" && (
        <SelectField
          label="Energia da forma incorpórea"
          compact
          value={value.energy || ""}
          onChange={(event) => update({ energy: event.target.value })}
        >
          <option value="">Selecione a energia</option>
          {Object.entries(trainerSpiritEnergies).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
      )}
      <label>
        <input
          type="checkbox"
          checked={value.isMount === true}
          onChange={(event) => update({ isMount: event.target.checked })}
        />{" "}
        É uma montaria (usa os deslocamentos que ela fornece)
      </label>
      <strong>Perícias treinadas (3)</strong>
      <ToggleList
        name="Perícias do melhor amigo"
        options={trainerCompanionSkillIds.map((id) => ({
          id,
          name: skills[id]!.name,
        }))}
        selected={value.skills || []}
        maxSelection={3}
        onToggle={(id) =>
          update({
            skills: (value.skills || []).includes(id)
              ? value.skills!.filter((skillId) => skillId !== id)
              : [...(value.skills || []), id],
          })
        }
      />
      {tricks.map((trick, index) => (
        <TrainerTrickSelect
          key={index}
          label={`Truque ${index + 1}`}
          value={trick}
          onChange={(next) =>
            update({
              tricks: tricks.map((entry, entryIndex) =>
                entryIndex === index ? next : entry,
              ),
            })
          }
        />
      ))}
    </>
  );
}

export default TrainerCompanionFields;

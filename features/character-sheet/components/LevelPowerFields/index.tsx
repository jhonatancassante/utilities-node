import SelectField from "@/components/SelectField";
import { CRAFT_OPTIONS } from "@/features/character-sheet/lib/rules/craft.ts";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import type { LevelModel } from "@/features/character-sheet/lib/level-model.ts";
import type { TrainerCompanion } from "@/features/character-sheet/lib/rules/trainer.ts";
import TextField from "@/features/character-sheet/components/TextField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.ts";
import { barbarianTotems } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import {
  spellsByName as spells,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.ts";
import { isSpellAllowedForDeity } from "@/features/character-sheet/lib/rules/spellcasting.ts";
import { getSheetGrantedSpells } from "@/features/character-sheet/lib/sheet-view.ts";
import RacePowerOptionFields from "@/features/character-sheet/components/RacePowerOptionFields";
import { getRaceTierChoiceId } from "@/features/character-sheet/lib/rules/race-powers.ts";
import { PROFICIENCY_LABELS } from "@/features/character-sheet/lib/labels.ts";
import { getChoosableProficiencies } from "@/features/character-sheet/lib/rules/proficiency.ts";
import type { PowerChoiceType } from "@/features/character-sheet/lib/rules/progression.ts";
import { getCharacterTier } from "@/features/character-sheet/lib/rules/progression-validation.ts";

import {
  skillOptions,
  extraPowerOptions,
} from "@/features/character-sheet/lib/progression-options.ts";
import GiftOptionFields from "@/features/character-sheet/components/GiftOptionFields";
import { TrainerTrickSelect } from "@/features/character-sheet/components/TrainerCompanionFields";
import {
  buildTeachedTrickValue,
  collectTrainerBuild,
} from "@/features/character-sheet/lib/rules/trainer.ts";
import DistinctionPicker from "@/features/character-sheet/components/DistinctionPicker";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";

type TeachTrickFieldsProps = {
  companions: TrainerCompanion[];
  value: string;
  onChange: (value: string) => void;
};

type LevelPowerFieldsProps = {
  progress: CharacterProgressionState;
  level: LevelModel;
};

// Magia que o poder ensina: uma escola ou um tipo, ou vários.
type LearnSpellRule = {
  school?: string | string[];
  type?: string | string[];
};

function TeachTrickFields({
  companions,
  value,
  onChange,
}: TeachTrickFieldsProps) {
  const [companion = "0", trickId = "", ...rest] = value.split(":");
  const option = rest.join(":") || undefined;

  return (
    <>
      <SelectField
        label="Melhor amigo que aprende o truque"
        value={companion}
        onChange={(event) =>
          onChange(
            buildTeachedTrickValue({
              companion: event.target.value,
              trickId,
              option,
            }),
          )
        }
      >
        {companions.map((_, position) => (
          <option key={position} value={String(position)}>
            Melhor amigo {position + 1}
          </option>
        ))}
      </SelectField>
      <TrainerTrickSelect
        label="Truque adicional"
        value={trickId ? { id: trickId, option } : {}}
        onChange={(next) =>
          onChange(
            buildTeachedTrickValue({
              companion,
              trickId: next.id,
              option: next.option,
            }),
          )
        }
      />
    </>
  );
}

function LevelPowerFields({ progress, level }: LevelPowerFieldsProps) {
  const {
    allSelectedKnownSpellIds,
    handlePowerTypeChange,
    handlePowerChange,
    updatePowerOption,
    deityId,
    draft,
    levels,
    progression,
  } = progress;
  const {
    entry,
    index,
    context,
    classLevel,
    powerType,
    powerOptions,
    selectedPower,
  } = level;
  const chosenFocusIds = levels.flatMap(({ power }) =>
    power?.id === "foco-em-magia" ? power.options?.focusSpellId || [] : [],
  );
  // Foco em Magia vale para as magias que o personagem lança; a Especialização, só
  // para as que já têm o Foco.
  const focusSpellIds =
    entry.power?.id === "especializacao-em-magia" && chosenFocusIds.length
      ? chosenFocusIds
      : [
          ...allSelectedKnownSpellIds,
          ...(progression.knownSpellIds || []),
          ...getSheetGrantedSpells(draft, progression).map(
            ({ spellId }) => spellId,
          ),
        ];

  return (
    <>
      <DistinctionPicker progress={progress} index={index} />
      {classLevel === 1 ? (
        <ProgressionNote>
          Primeiro nível nesta classe: recebe as habilidades de 1º nível, mas
          não escolhe poder de classe nem recebe novamente as perícias e
          proficiências iniciais.
        </ProgressionNote>
      ) : (
        <div className="grid items-start gap-3 sm:grid-cols-[minmax(--spacing(36),0.7fr)_minmax(0,1.3fr)]">
          <SelectField
            label="Categoria do poder"
            value={powerType}
            onChange={(event) =>
              handlePowerTypeChange(
                index,
                event.target.value as PowerChoiceType | "",
              )
            }
          >
            <option value="">Selecione</option>
            <option value="class">Poder de classe</option>
            <option value="general">Poder geral</option>
            <option value="tormenta">Poder da Tormenta</option>
            {context.character.distinctionIds?.length > 0 && (
              <option value="distinction">Poder de distinção</option>
            )}
            {context.character.divineStatus > 0 && (
              <option value="gift">Dádiva divina</option>
            )}
            {getRaceTierChoiceId(context.racePowerContext.raceId) && (
              <option value="race">Poder de raça</option>
            )}
          </SelectField>
          {powerType && (
            <PowerChoiceList
              label="Poder escolhido"
              name="Poder escolhido"
              options={powerOptions}
              selected={entry.power?.id || ""}
              onChange={(value) => handlePowerChange(index, value)}
              emptyLabel="Selecione um poder"
            />
          )}
          {powerType === "race" && selectedPower && (
            <RacePowerOptionFields
              power={selectedPower}
              options={entry.power?.options || {}}
              trainedSkillIds={context.character.trainedSkills}
              classIds={context.character.classIds}
              onChange={(key, value) => updatePowerOption(index, key, value)}
            />
          )}
          {powerType === "distinction" && selectedPower?.optionRule && (
            <SelectField
              label={selectedPower.optionRule.label}
              value={entry.power?.options?.[selectedPower.optionRule.key] || ""}
              onChange={(event) =>
                updatePowerOption(
                  index,
                  selectedPower.optionRule!.key,
                  event.target.value,
                )
              }
            >
              <option value="">Selecione uma opção</option>
              {selectedPower.optionRule.choices.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </SelectField>
          )}
          {powerType === "gift" && selectedPower?.option && (
            <GiftOptionFields
              gift={selectedPower}
              options={entry.power?.options || {}}
              status={context.character.divineStatus}
              ownedCount={
                levels
                  .slice(0, index)
                  .filter((other) => other.power?.id === selectedPower.id)
                  .length
              }
              trainedSkillIds={context.character.trainedSkills}
              onChange={(key, value) => updatePowerOption(index, key, value)}
            />
          )}
          {selectedPower?.effectDescription && (
            <ProgressionNote>{selectedPower.effectDescription}</ProgressionNote>
          )}
          {selectedPower?.effect?.learnSpell &&
            typeof selectedPower.effect.learnSpell === "object" && (
              <PowerChoiceList
                label="Magia aprendida por este poder"
                name="Magia aprendida por este poder"
                allowEmpty={false}
                emptyLabel="Selecione uma magia"
                options={toSpellChoiceOptions(
                  spells.filter((spell) => {
                    const rule = selectedPower.effect!
                      .learnSpell as LearnSpellRule;
                    const schools = Array.isArray(rule.school)
                      ? rule.school
                      : [rule.school];
                    const types = Array.isArray(rule.type)
                      ? rule.type
                      : [rule.type];
                    return (
                      isSpellAllowedForDeity(spell.id, deityId) &&
                      (!schools[0] || schools.includes(spell.school)) &&
                      (!types[0] || types.includes(spell.type)) &&
                      spell.circle <=
                        (context.character.maximumSpellCircle || 1)
                    );
                  }),
                )}
                selected={entry.power?.options?.spellId || ""}
                onChange={(value) => updatePowerOption(index, "spellId", value)}
              />
            )}
          {["magic-trick", "prayer"].includes(entry.power?.id as string) && (
            <PowerChoiceList
              label={
                entry.power!.id === "magic-trick"
                  ? "Magia aprendida pelo Truque Mágico"
                  : "Magia divina aprendida por Orar"
              }
              name="Magia aprendida"
              allowEmpty={false}
              emptyLabel="Selecione uma magia"
              options={toSpellChoiceOptions(
                spells.filter(
                  (spell) =>
                    isSpellAllowedForDeity(spell.id, deityId) &&
                    (entry.power!.id === "magic-trick"
                      ? spell.type === "arcane" && spell.circle === 1
                      : spell.type === "divine" && spell.circle === 1),
                ),
                (spell) =>
                  allSelectedKnownSpellIds.includes(spell.id) &&
                  entry.power?.options?.spellId !== spell.id,
              )}
              selected={entry.power?.options?.spellId || ""}
              onChange={(value) => updatePowerOption(index, "spellId", value)}
            />
          )}
          {["foco-em-magia", "especializacao-em-magia"].includes(
            entry.power?.id as string,
          ) && (
            <PowerChoiceList
              label="Magia escolhida"
              name="Magia escolhida"
              allowEmpty={false}
              emptyLabel="Selecione uma magia"
              options={toSpellChoiceOptions(
                spells.filter(({ id }) => focusSpellIds.includes(id)),
              )}
              selected={entry.power?.options?.focusSpellId || ""}
              onChange={(value) =>
                updatePowerOption(index, "focusSpellId", value)
              }
            />
          )}
          {entry.power?.id === "spirit-totem" &&
            entry.power?.options?.totemId && (
              <ProgressionNote>
                Magia concedida:{" "}
                {barbarianTotems[entry.power.options.totemId]?.spell}
              </ProgressionNote>
            )}
          {entry.power?.id === "teach-trick" && (
            <TeachTrickFields
              companions={
                collectTrainerBuild(levels.slice(0, index)).companions
              }
              value={entry.power?.options?.teachedTrick || ""}
              onChange={(value) =>
                updatePowerOption(index, "teachedTrick", value)
              }
            />
          )}
          {extraPowerOptions[entry.power?.id as string] && (
            <SelectField
              label={extraPowerOptions[entry.power!.id]!.label}
              value={
                entry.power?.options?.[
                  extraPowerOptions[entry.power!.id]!.key
                ] || ""
              }
              onChange={(event) =>
                updatePowerOption(
                  index,
                  extraPowerOptions[entry.power!.id]!.key,
                  event.target.value,
                )
              }
            >
              <option value="">Selecione uma opção</option>
              {extraPowerOptions[entry.power!.id]!.options.map(
                ([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ),
              )}
            </SelectField>
          )}
          {["favored-enemy", "weapon-specialization"].includes(
            entry.power?.id as string,
          ) && (
            <TextField
              label={
                entry.power!.id === "favored-enemy"
                  ? "Tipo de criatura ou raça escolhida"
                  : "Arma escolhida"
              }
              value={
                entry.power?.options?.[
                  entry.power!.id === "favored-enemy"
                    ? "creatureType"
                    : "weaponId"
                ] || ""
              }
              onChange={(event) =>
                updatePowerOption(
                  index,
                  entry.power!.id === "favored-enemy"
                    ? "creatureType"
                    : "weaponId",
                  event.target.value,
                )
              }
            />
          )}
          {["treinamento-em-pericia", "foco-em-pericia"].includes(
            entry.power?.id as string,
          ) && (
            <SelectField
              label={
                entry.power!.id === "foco-em-pericia"
                  ? "Perícia treinada para receber Foco"
                  : "Perícia que será treinada"
              }
              value={entry.power?.options?.skillId || ""}
              onChange={(event) =>
                updatePowerOption(index, "skillId", event.target.value)
              }
            >
              <option value="">Selecione uma perícia</option>
              {skillOptions
                .filter((skill) =>
                  entry.power!.id === "foco-em-pericia"
                    ? context.character.trainedSkills.includes(skill.id)
                    : skill.id === "craft" ||
                      !context.character.trainedSkills.includes(skill.id),
                )
                .map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
            </SelectField>
          )}
          {entry.power?.id === "treinamento-em-pericia" &&
            entry.power?.options?.skillId === "craft" && (
              <PowerChoiceList
                label="Especialização de Ofício"
                name="Especialização de Ofício"
                allowEmpty={false}
                allowCustom
                options={CRAFT_OPTIONS}
                selected={entry.power?.options?.craftSpecialization || ""}
                emptyLabel="Buscar ou criar ofício…"
                searchPlaceholder="Buscar ou criar ofício…"
                onChange={(value) =>
                  updatePowerOption(index, "craftSpecialization", value)
                }
              />
            )}
          {entry.power?.id === "proficiencia" && (
            <SelectField
              label="Proficiência concedida"
              value={entry.power?.options?.proficiencyId || ""}
              onChange={(event) =>
                updatePowerOption(index, "proficiencyId", event.target.value)
              }
            >
              <option value="">Selecione uma proficiência</option>
              {getChoosableProficiencies(context.character.proficiencies).map(
                (proficiency) => (
                  <option key={proficiency} value={proficiency}>
                    {PROFICIENCY_LABELS[proficiency] || proficiency}
                  </option>
                ),
              )}
            </SelectField>
          )}
          {entry.power?.id === "foco-em-arma" && (
            <TextField
              label="Arma escolhida"
              value={entry.power?.options?.weaponId || ""}
              onChange={(event) =>
                updatePowerOption(index, "weaponId", event.target.value)
              }
              placeholder="Informe o nome da arma"
            />
          )}
          {typeof selectedPower?.effect?.attributeBonus === "number" && (
            <SelectField
              label="Atributo que receberá +1"
              value={entry.power?.options?.attributeId || ""}
              onChange={(event) =>
                updatePowerOption(index, "attributeId", event.target.value)
              }
            >
              <option value="">Selecione o atributo</option>
              {ATTRIBUTE_IDS.map((attributeId) => {
                const alreadyIncreased =
                  context.character.attributeIncreaseSelections?.[
                    getCharacterTier(context.character.level).id
                  ]?.[attributeId];

                return (
                  <option
                    key={attributeId}
                    value={attributeId}
                    disabled={Boolean(alreadyIncreased)}
                  >
                    {ATTRIBUTE_LABELS[attributeId]} (
                    {context.character.attributes[attributeId] ?? 0})
                    {alreadyIncreased ? " — já aumentado neste patamar" : ""}
                  </option>
                );
              })}
            </SelectField>
          )}
        </div>
      )}
    </>
  );
}

export default LevelPowerFields;

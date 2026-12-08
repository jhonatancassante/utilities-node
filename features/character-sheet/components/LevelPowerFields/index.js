import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.js";
import { barbarianTotems } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import {
  getSpellSource,
  spellsByName as spells,
} from "@/features/character-sheet/lib/spell-options.js";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import { isSpellAllowedForDeity } from "@/features/character-sheet/lib/rules/spellcasting.js";
import { getCharacterTier } from "@/features/character-sheet/lib/rules/progression-validation.js";

import {
  skillOptions,
  proficiencyOptions,
  extraPowerOptions,
} from "@/features/character-sheet/lib/progression-options.js";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

function LevelPowerFields({ progress, level }) {
  const {
    allSelectedKnownSpellIds,
    handlePowerTypeChange,
    handlePowerChange,
    updatePowerOption,
    deityId,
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

  return (
    <>
      {classLevel === 1 ? (
        <ProgressionNote>
          Primeiro nível nesta classe: recebe as habilidades de 1º nível, mas
          não escolhe poder de classe nem recebe novamente as perícias e
          proficiências iniciais.
        </ProgressionNote>
      ) : (
        <div className={styles.powerFields}>
          <SelectField
            label="Categoria do poder"
            compact
            value={powerType}
            onChange={(event) =>
              handlePowerTypeChange(index, event.target.value)
            }
          >
            <option value="">Selecione</option>
            <option value="class">Poder de classe</option>
            <option value="general">Poder geral</option>
            <option value="tormenta">Poder da Tormenta</option>
          </SelectField>
          {powerType && (
            <PowerChoiceList
              label="Poder escolhido"
              compact
              name="Poder escolhido"
              options={powerOptions}
              selected={entry.power?.id || ""}
              onChange={(value) => handlePowerChange(index, value)}
              emptyLabel="Selecione um poder"
            />
          )}
          {selectedPower?.effectDescription && (
            <ProgressionNote>{selectedPower.effectDescription}</ProgressionNote>
          )}
          {selectedPower?.effect?.learnSpell &&
            typeof selectedPower.effect.learnSpell === "object" && (
              <SelectField
                label={
                  <>
                    Magia aprendida por este poder
                    <SourceBadge
                      source={getSpellSource(entry.power?.options?.spellId)}
                    />
                  </>
                }
                compact
                value={entry.power?.options?.spellId || ""}
                onChange={(event) =>
                  updatePowerOption(index, "spellId", event.target.value)
                }
              >
                <option value="">Selecione uma magia</option>
                {spells
                  .filter((spell) => {
                    const rule = selectedPower.effect.learnSpell;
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
                  })
                  .map((spell) => (
                    <option key={`${spell.type}-${spell.id}`} value={spell.id}>
                      {spell.name} ({spell.circle}º círculo)
                    </option>
                  ))}
              </SelectField>
            )}
          {["magic-trick", "prayer"].includes(entry.power?.id) && (
            <SelectField
              label={
                <>
                  {entry.power.id === "magic-trick"
                    ? "Magia aprendida pelo Truque Mágico"
                    : "Magia divina aprendida por Orar"}
                  <SourceBadge
                    source={getSpellSource(entry.power?.options?.spellId)}
                  />
                </>
              }
              compact
              value={entry.power?.options?.spellId || ""}
              onChange={(event) =>
                updatePowerOption(index, "spellId", event.target.value)
              }
            >
              <option value="">Selecione uma magia</option>
              {spells
                .filter(
                  (spell) =>
                    isSpellAllowedForDeity(spell.id, deityId) &&
                    (entry.power.id === "magic-trick"
                      ? spell.type === "arcane" && spell.circle === 1
                      : spell.type === "divine" && spell.circle === 1),
                )
                .map((spell) => (
                  <option
                    key={`${spell.type}-${spell.id}`}
                    value={spell.id}
                    disabled={
                      allSelectedKnownSpellIds.includes(spell.id) &&
                      entry.power?.options?.spellId !== spell.id
                    }
                  >
                    {spell.name} ({spell.circle}º círculo)
                  </option>
                ))}
            </SelectField>
          )}
          {entry.power?.id === "spirit-totem" &&
            entry.power?.options?.totemId && (
              <ProgressionNote>
                Magia concedida:{" "}
                {barbarianTotems[entry.power.options.totemId]?.spell}
              </ProgressionNote>
            )}
          {extraPowerOptions[entry.power?.id] && (
            <SelectField
              label={extraPowerOptions[entry.power.id].label}
              compact
              value={
                entry.power?.options?.[extraPowerOptions[entry.power.id].key] ||
                ""
              }
              onChange={(event) =>
                updatePowerOption(
                  index,
                  extraPowerOptions[entry.power.id].key,
                  event.target.value,
                )
              }
            >
              <option value="">Selecione uma opção</option>
              {extraPowerOptions[entry.power.id].options.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </SelectField>
          )}
          {["favored-enemy", "weapon-specialization"].includes(
            entry.power?.id,
          ) && (
            <TextField
              label={
                entry.power.id === "favored-enemy"
                  ? "Tipo de criatura ou raça escolhida"
                  : "Arma escolhida"
              }
              compact
              value={
                entry.power?.options?.[
                  entry.power.id === "favored-enemy"
                    ? "creatureType"
                    : "weaponId"
                ] || ""
              }
              onChange={(event) =>
                updatePowerOption(
                  index,
                  entry.power.id === "favored-enemy"
                    ? "creatureType"
                    : "weaponId",
                  event.target.value,
                )
              }
            />
          )}
          {["treinamento-em-pericia", "foco-em-pericia"].includes(
            entry.power?.id,
          ) && (
            <SelectField
              label={
                entry.power.id === "foco-em-pericia"
                  ? "Perícia treinada para receber Foco"
                  : "Perícia que será treinada"
              }
              compact
              value={entry.power?.options?.skillId || ""}
              onChange={(event) =>
                updatePowerOption(index, "skillId", event.target.value)
              }
            >
              <option value="">Selecione uma perícia</option>
              {skillOptions
                .filter((skill) =>
                  entry.power.id === "foco-em-pericia"
                    ? context.character.trainedSkills.includes(skill.id)
                    : !context.character.trainedSkills.includes(skill.id),
                )
                .map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
            </SelectField>
          )}
          {entry.power?.id === "proficiencia" && (
            <SelectField
              label="Proficiência concedida"
              compact
              value={entry.power?.options?.proficiencyId || ""}
              onChange={(event) =>
                updatePowerOption(index, "proficiencyId", event.target.value)
              }
            >
              <option value="">Selecione uma proficiência</option>
              {proficiencyOptions
                .filter(
                  (proficiency) =>
                    !context.character.proficiencies.includes(proficiency),
                )
                .map((proficiency) => (
                  <option key={proficiency} value={proficiency}>
                    {proficiency}
                  </option>
                ))}
            </SelectField>
          )}
          {entry.power?.id === "foco-em-arma" && (
            <TextField
              label="Arma escolhida"
              compact
              value={entry.power?.options?.weaponId || ""}
              onChange={(event) =>
                updatePowerOption(index, "weaponId", event.target.value)
              }
              placeholder="Informe o nome da arma"
            />
          )}
          {selectedPower?.effect?.attributeBonus && (
            <SelectField
              label="Atributo que receberá +1"
              compact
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

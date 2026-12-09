import SelectField from "@/components/SelectField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import { getRaceChoiceValueLabel } from "@/features/character-sheet/lib/labels.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { canBorrowClassPower } from "@/features/character-sheet/lib/rules/race-powers.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import {
  spellsByName,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.js";

// Informações extras de um poder de raça (perícia, magia ou opção fixa), na
// criação e ao escolhê-lo no lugar de um poder de classe.
function RacePowerOptionFields({
  power,
  options = {},
  trainedSkillIds = [],
  usedSpellIds = [],
  classIds = [],
  onChange,
}) {
  return (power.options || []).map((spec) => {
    const label = `${power.name} — ${spec.label}`;
    const value = options[spec.key] || "";

    if (spec.kind === "spell") {
      return (
        <PowerChoiceList
          key={spec.key}
          label={label}
          name={label}
          compact
          allowEmpty={false}
          emptyLabel="Selecione uma magia"
          options={toSpellChoiceOptions(
            spellsByName.filter(
              ({ circle, type }) =>
                circle === spec.circle &&
                (!spec.spellType || type === spec.spellType),
            ),
            (spell) => usedSpellIds.includes(spell.id) && spell.id !== value,
          )}
          selected={value}
          onChange={(next) => onChange(spec.key, next)}
        />
      );
    }

    const choices =
      spec.kind === "skill"
        ? Object.values(skills)
            .filter(({ id }) => trainedSkillIds.includes(id))
            .map(({ id, name }) => ({ id, name }))
        : spec.kind === "classPower"
          ? Object.entries(classPowers)
              .filter(([classId]) => !classIds.includes(classId))
              .flatMap(([classId, list]) =>
                list.filter(canBorrowClassPower).map(({ id, name }) => ({
                  id: `${classId}:${id}`,
                  name: `${classes[classId].name}: ${name}`,
                })),
              )
          : spec.values.map((id) => ({
              id,
              name: spec.labels?.[id] ?? getRaceChoiceValueLabel(id),
            }));

    return (
      <SelectField
        key={spec.key}
        label={label}
        compact
        value={value}
        onChange={(event) => onChange(spec.key, event.target.value)}
      >
        <option value="">Selecione</option>
        {choices.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </SelectField>
    );
  });
}

export default RacePowerOptionFields;

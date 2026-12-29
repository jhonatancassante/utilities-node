import SelectField from "@/components/SelectField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.ts";
import type { DivineGift } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import type { PowerChoiceOptions } from "@/features/character-sheet/lib/rules/progression.ts";
import { skillOptions } from "@/features/character-sheet/lib/progression-options.ts";
import {
  spellsByName as spells,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.ts";

type GiftOptionFieldsProps = {
  // Só para dádivas que pedem uma escolha.
  gift: { option?: DivineGift["option"] };
  options: PowerChoiceOptions;
  status: number;
  ownedCount: number;
  trainedSkillIds: string[];
  onChange: (key: string, value: string | string[]) => void;
};

// Informações extras de uma dádiva de deus menor (Deuses de Arton, pp. 235–236).
function GiftOptionFields({
  gift,
  options,
  status,
  ownedCount,
  trainedSkillIds,
  onChange,
}: GiftOptionFieldsProps) {
  const { kind, key, label } = gift.option!;

  if (kind === "attribute") {
    return (
      <SelectField
        label={label}
        compact
        value={options[key] || ""}
        onChange={(event) => onChange(key, event.target.value)}
      >
        <option value="">Selecione o atributo</option>
        {ATTRIBUTE_IDS.map((attributeId) => (
          <option key={attributeId} value={attributeId}>
            {ATTRIBUTE_LABELS[attributeId]}
          </option>
        ))}
      </SelectField>
    );
  }

  if (kind === "skill") {
    return (
      <SelectField
        label={`${label} (exceto Luta e Pontaria)`}
        compact
        value={options[key] || ""}
        onChange={(event) => onChange(key, event.target.value)}
      >
        <option value="">Selecione uma perícia</option>
        {skillOptions
          .filter(({ id }) => !["fight", "aim"].includes(id))
          .map((skill) => (
            <option key={skill.id} value={skill.id}>
              {skill.name}
            </option>
          ))}
      </SelectField>
    );
  }

  if (kind === "skills") {
    const selected = (options[key] as string[] | undefined) || [];

    return [0, 1, 2].map((slot) => (
      <SelectField
        key={slot}
        label={`${label} ${slot + 1}`}
        compact
        value={selected[slot] || ""}
        onChange={(event) => {
          const next = [...selected];
          next[slot] = event.target.value;
          onChange(key, next.filter(Boolean));
        }}
      >
        <option value="">{slot === 0 ? "Selecione" : "Nenhuma"}</option>
        {skillOptions
          .filter(
            ({ id }) =>
              !trainedSkillIds.includes(id) &&
              (selected[slot] === id || !selected.includes(id)),
          )
          .map((skill) => (
            <option key={skill.id} value={skill.id}>
              {skill.name}
            </option>
          ))}
      </SelectField>
    ));
  }

  if (kind === "spell") {
    const circle = Math.min(ownedCount + 1, status);

    return (
      <PowerChoiceList
        label={`${label} (até o ${circle}º círculo)`}
        name={label}
        compact
        allowEmpty={false}
        emptyLabel="Selecione uma magia"
        options={toSpellChoiceOptions(
          spells.filter(
            (spell) => spell.type === "divine" && spell.circle <= circle,
          ),
        )}
        selected={(options[key] as string | undefined) || ""}
        onChange={(value) => onChange(key, value)}
      />
    );
  }

  return null;
}

export default GiftOptionFields;

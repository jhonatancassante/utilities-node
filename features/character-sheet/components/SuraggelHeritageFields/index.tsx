import SelectField from "@/components/SelectField";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { skillOptions } from "@/features/character-sheet/lib/creation-view.ts";
import type { HeritageOptions } from "@/features/character-sheet/lib/rules/data/races.ts";
import { ATTRIBUTE_LABELS } from "@/features/character-sheet/lib/rules/constants.ts";
import { suraggelHeritagesById } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/suraggel-heritages.ts";
import {
  SURAGGEL_ARCANE_FIRST_CIRCLE_SPELLS,
  SURAGGEL_EXOTIC_WEAPONS,
} from "@/features/character-sheet/lib/rules/suraggel-heritage.ts";

import {
  SheetFieldGrid,
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

const FORM_LABELS: Readonly<Record<string, string>> = Object.freeze({
  agile: "Ágil",
  sneaky: "Sorrateira",
  swift: "Veloz",
  ferocious: "Feroz",
  resistant: "Resistente",
});

const ELF_ABILITY_LABELS = Object.freeze({
  "grace-of-glorienn": "Graça de Glórienn (deslocamento 12m)",
  "magical-blood": "Sangue Mágico (+1 PM por nível)",
});

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "pt-BR");

// Escolhas extras da herança planar do suraggel (Deuses de Arton).
function SuraggelHeritageFields({
  character,
}: {
  character: CharacterCreation;
}) {
  const { draft, actions } = character;
  const heritage =
    suraggelHeritagesById[draft.raceSelections?.heritage as string];
  const type = heritage?.options?.type;

  if (draft.raceId !== "suraggel" || !heritage) {
    return null;
  }

  const options = draft.raceSelections.heritageOptions || {};
  const update = (patch: HeritageOptions) =>
    actions.setNested("raceSelections", "heritageOptions", {
      ...options,
      ...patch,
    });
  const toggleList = (
    key: "skills" | "weaponIds",
    id: string,
    count: number,
  ) => {
    const current = options[key] || [];

    update({
      [key]: current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id].slice(0, count),
    });
  };

  return (
    <SheetSubSection>
      <h3>{heritage.name}</h3>
      <SheetHelper>{heritage.description}</SheetHelper>

      {type === "attribute" && (
        <SheetFieldGrid>
          <SelectField
            label="Atributo sorteado (+1)"
            value={options.attribute || ""}
            onChange={(event) => update({ attribute: event.target.value })}
          >
            <option value="">Selecione</option>
            {Object.entries(ATTRIBUTE_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </SelectField>
        </SheetFieldGrid>
      )}

      {type === "form" && (
        <SheetFieldGrid>
          <SelectField
            label="Forma Selvagem"
            value={options.form || ""}
            onChange={(event) => update({ form: event.target.value })}
          >
            <option value="">Selecione</option>
            {heritage.options!.forms!.map((id) => (
              <option key={id} value={id}>
                {FORM_LABELS[id]}
              </option>
            ))}
          </SelectField>
        </SheetFieldGrid>
      )}

      {type === "skills" && (
        <ToggleList
          name={`Perícias de ${heritage.name}`}
          options={
            heritage.options!.skillIds
              ? skillOptions.filter(({ id }) =>
                  heritage.options!.skillIds!.includes(id),
                )
              : skillOptions
          }
          selected={options.skills || []}
          maxSelection={heritage.options!.count}
          onToggle={(id) => toggleList("skills", id, heritage.options!.count!)}
        />
      )}

      {type === "spell" && (
        <SheetFieldGrid>
          <SelectField
            label="Magia arcana de 1º círculo"
            value={options.spellId || ""}
            onChange={(event) => update({ spellId: event.target.value })}
          >
            <option value="">Selecione</option>
            {[...SURAGGEL_ARCANE_FIRST_CIRCLE_SPELLS]
              .sort(byName)
              .map((spell) => (
                <option key={spell.id} value={spell.id}>
                  {spell.name}
                </option>
              ))}
          </SelectField>
          <SelectField
            label="Atributo-chave"
            value={options.attribute || ""}
            onChange={(event) => update({ attribute: event.target.value })}
          >
            <option value="">Selecione</option>
            <option value="intelligence">Inteligência</option>
            <option value="charisma">Carisma</option>
          </SelectField>
        </SheetFieldGrid>
      )}

      {type === "elfAbility" && (
        <SheetFieldGrid>
          <SelectField
            label="Habilidade racial dos elfos"
            value={options.ability || ""}
            onChange={(event) => update({ ability: event.target.value })}
          >
            <option value="">Selecione</option>
            {Object.entries(ELF_ABILITY_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </SelectField>
        </SheetFieldGrid>
      )}

      {type === "weapons" && (
        <>
          <SheetFieldGrid>
            <SelectField
              label="Proficiência"
              value={options.mode || ""}
              onChange={(event) => update({ mode: event.target.value })}
            >
              <option value="">Selecione</option>
              <option value="martial">Armas marciais</option>
              <option value="exotic">Duas armas exóticas</option>
            </SelectField>
          </SheetFieldGrid>
          {options.mode === "exotic" && (
            <ToggleList
              name="Armas exóticas de Herança de Werra"
              options={SURAGGEL_EXOTIC_WEAPONS.map(({ id, name }) => ({
                id,
                name,
              }))}
              selected={options.weaponIds || []}
              maxSelection={2}
              onToggle={(id) => toggleList("weaponIds", id, 2)}
            />
          )}
        </>
      )}
    </SheetSubSection>
  );
}

export default SuraggelHeritageFields;

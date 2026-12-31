"use client";

import SelectField from "@/components/SelectField";
import RaceChoiceField from "@/features/character-sheet/components/RaceChoiceField";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import { getRaceModifierSlots } from "@/features/character-sheet/lib/rules/attributes.ts";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.ts";
import {
  races,
  resolveRaceVariant,
} from "@/features/character-sheet/lib/rules/data/races.ts";

import SheetSection, {
  SheetFieldGrid,
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

type SubSectionOpenRaceProps = {
  slots: number[];
  assignments: string[];
  onChange: (index: number, attribute: string) => void;
};

function SubSectionOpenRace({
  slots,
  assignments,
  onChange,
}: SubSectionOpenRaceProps) {
  return (
    <SheetSubSection>
      <h3>Modificadores raciais abertos</h3>
      <SheetHelper>
        Aplique cada modificador de atributo da raça no atributo que quiser, no
        máximo um por atributo.
      </SheetHelper>
      <SheetFieldGrid>
        {slots.map((modifier, index) => (
          <SelectField
            key={`${index}-${modifier}`}
            label={`Modificador ${modifier > 0 ? "+" : "–"}${Math.abs(modifier)}`}
            value={assignments[index]}
            onChange={(event) => onChange(index, event.target.value)}
          >
            <option value="">Selecione o atributo</option>
            {ATTRIBUTE_IDS.map((attribute) => (
              <option
                key={attribute}
                value={attribute}
                disabled={
                  assignments[index] !== attribute &&
                  assignments.includes(attribute)
                }
              >
                {ATTRIBUTE_LABELS[attribute]}
              </option>
            ))}
          </SelectField>
        ))}
      </SheetFieldGrid>
    </SheetSubSection>
  );
}

// Escolhas da raça que mudam os atributos. Ficam na etapa Atributos para o valor
// final já valer nos requisitos da origem e nas perícias de Inteligência.
function RaceAttributeSection({ character }: { character: CharacterCreation }) {
  const { draft, actions, view, getFieldErrors } = character;
  const { enabledSources } = useSourceFilter();
  // Chassi de bronze (golem) dá +1 em dois atributos à escolha.
  const flexibleRace = resolveRaceVariant(draft.raceId, draft.raceSelections);
  // Raças abertas: cada modificador fixo da raça vai para um atributo à escolha.
  const openSlots = draft.openRaces
    ? getRaceModifierSlots(draft.raceId, draft.raceSelections)
    : [];
  const openAssignments = openSlots.map(
    (_, index) => draft.openRaceAttributes?.[index] || "",
  );
  // Com o livro desligado no filtro, as escolhas de golem desperto somem
  // (a menos que já estejam escolhidas).
  const variantSource = races[draft.raceId]?.variants?.source;
  const choiceFields = view.raceAttributeFields.filter(
    ([id]) =>
      !variantSource ||
      enabledSources.includes(variantSource) ||
      draft.raceSelections[id],
  );
  const error = getFieldErrors("raceAttributes").join(" ");

  if (
    !flexibleRace?.flexibleBonuses &&
    openSlots.length === 0 &&
    choiceFields.length === 0
  ) {
    return null;
  }

  return (
    <SheetSection
      title="Atributos da raça"
      description="Escolhas da raça que mudam os atributos. O valor final aparece em cada atributo."
      error={error}
      errorId="race-attributes-error"
    >
      {choiceFields.length > 0 && (
        <SheetFieldGrid>
          {choiceFields.map(([choiceId, values]) => (
            <RaceChoiceField
              key={choiceId}
              character={character}
              choiceId={choiceId}
              allowedValues={values}
            />
          ))}
        </SheetFieldGrid>
      )}

      {openSlots.length > 0 && (
        <SubSectionOpenRace
          slots={openSlots}
          assignments={openAssignments}
          onChange={(index, attribute) => {
            const next = [...openAssignments];

            next[index] = attribute;
            actions.set("openRaceAttributes", next);
          }}
        />
      )}

      {flexibleRace?.flexibleBonuses && (
        <SheetSubSection>
          <h3>Bônus flexíveis de atributo</h3>
          <SheetHelper>
            {flexibleRace.flexibleBonuses.allowSingleDouble
              ? `Escolha ${flexibleRace.flexibleBonuses.count} atributos diferentes para receber +1 ou 1 atributo para receber +2.`
              : `Escolha ${flexibleRace.flexibleBonuses.count} atributos diferentes para receber +1.`}
          </SheetHelper>
          <ToggleList
            name="Atributos flexíveis"
            options={flexibleRace.flexibleBonuses.allowedAttributes.map(
              (id) => ({ id, name: ATTRIBUTE_LABELS[id] }),
            )}
            selected={draft.flexibleAttributes}
            maxSelection={flexibleRace.flexibleBonuses.count}
            onToggle={(id) => actions.changeArray("flexibleAttributes", id)}
          />
        </SheetSubSection>
      )}
    </SheetSection>
  );
}

export default RaceAttributeSection;

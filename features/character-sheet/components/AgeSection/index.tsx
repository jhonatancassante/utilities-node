import SelectField from "@/components/SelectField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { powerOptions } from "@/features/character-sheet/lib/creation-view.ts";
import {
  canChooseAgePower,
  getAgeBracket,
  getAgeComplication,
  getAgeRanges,
  getRequiredAgeComplications,
} from "@/features/character-sheet/lib/rules/age.ts";
import { AGE_COMPLICATIONS } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/ages.ts";

import SheetSection, {
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

const complicationOptions = AGE_COMPLICATIONS.map(({ id, name }) => ({
  id,
  name,
}));

// Idades variadas (Heróis de Arton, pp. 288–291): faixa etária, poder de Já Vi
// Coisas (adulto) e complicações de idade.
function AgeSection({ character }: { character: CharacterCreation }) {
  const { draft, actions, view, getFieldErrors } = character;
  const { getPowerOptions } = view;
  const bracket = getAgeBracket(draft.ageBracket);
  // Sem faixa, `undefined > 0` é falso: os avisos abaixo não aparecem.
  const ranges = getAgeRanges(draft.raceId);
  const required = getRequiredAgeComplications(
    draft.ageBracket,
    draft.agePower,
  );
  const selectedComplications = (draft.ageComplications || [])
    .map(getAgeComplication)
    .filter(Boolean) as { name: string; description: string }[];

  return (
    <SheetSection
      title="Idade"
      error={getFieldErrors("age").join(" ")}
      errorId="age-error"
      description="Regra opcional: a faixa etária muda atributos, níveis e traz complicações. Jovem é o padrão e não altera a ficha."
    >
      <SelectField
        label="Faixa etária"
        value={draft.ageBracket || "young"}
        onChange={(event) => actions.setAgeBracket(event.target.value)}
      >
        {ranges.map((range) => (
          <option key={range.id} value={range.id}>
            {range.name} ({range.label})
          </option>
        ))}
      </SelectField>
      {(bracket?.features.length as number) > 0 && (
        <SheetHelper>
          {bracket!.features
            .map(({ name, description }) => `${name}: ${description}`)
            .join(" ")}
        </SheetHelper>
      )}
      {(bracket?.extraLevels as number) > 0 && (
        <SheetHelper>
          Você começa com {bracket!.extraLevels} nível(is) extra(s): ao concluir
          a ficha, a evolução abre com esses níveis a mais.
        </SheetHelper>
      )}
      {canChooseAgePower(draft.ageBracket) && (
        <SheetSubSection>
          <h3>Já Vi Coisas</h3>
          <SheetHelper>
            O adulto pode receber um poder geral. Nesse caso, também recebe uma
            complicação de idade.
          </SheetHelper>
          <PowerChoiceList
            label="Poder geral (opcional)"
            name="Poder geral de Já Vi Coisas"
            options={getPowerOptions(powerOptions, "agePower")}
            selected={draft.agePower || ""}
            onChange={(id) => {
              actions.set("agePower", id);
              if (!id) {
                actions.set("ageComplications", []);
              }
            }}
            emptyLabel="Sem poder extra"
          />
        </SheetSubSection>
      )}
      {required > 0 && (
        <SheetSubSection>
          <h3>Complicações de idade</h3>
          <SheetHelper>
            Escolha {required} complicação(ões) de idade. Seus efeitos se
            acumulam e funcionam como complicações normais. Os efeitos numéricos
            entram na ficha; os demais ficam descritos nela.
          </SheetHelper>
          <ToggleList
            name="Complicações de idade"
            options={complicationOptions}
            selected={draft.ageComplications || []}
            maxSelection={required}
            onToggle={(id) => actions.changeArray("ageComplications", id)}
          />
          {selectedComplications.length > 0 && (
            <SheetHelper>
              {selectedComplications
                .map(({ name, description }) => `${name}: ${description}`)
                .join(" ")}
            </SheetHelper>
          )}
        </SheetSubSection>
      )}
    </SheetSection>
  );
}

export default AgeSection;

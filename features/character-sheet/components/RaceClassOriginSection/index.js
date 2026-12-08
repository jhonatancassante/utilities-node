import SelectField from "@/components/SelectField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ClassSection from "@/features/character-sheet/components/ClassSection";
import RaceSection from "@/features/character-sheet/components/RaceSection";
import { sortedOptions } from "@/features/character-sheet/lib/creation-view.js";
import { ARCANIST_PATH_LABELS } from "@/features/character-sheet/lib/rules/constants.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";

import SheetSection, {
  SheetFieldGrid,
} from "@/features/character-sheet/components/SheetSection";

function RaceClassOriginSection({ character }) {
  const { draft, actions, getFieldErrors } = character;

  return (
    <SheetSection
      step="02"
      title="Raça, classe e origem"
      description="Defina de onde veio e como enfrentará o mundo."
    >
      <SheetFieldGrid>
        <PowerChoiceList
          label="Raça"
          name="Raça"
          allowEmpty={false}
          errorId="race-selection-error"
          error={getFieldErrors("escolha uma raça").join(" ")}
          options={Object.values(races).sort((a, b) =>
            a.name.localeCompare(b.name, "pt-BR"),
          )}
          selected={draft.raceId}
          onChange={actions.changeRace}
        />
        <PowerChoiceList
          label="Classe"
          name="Classe"
          allowEmpty={false}
          options={sortedOptions(classes)}
          selected={draft.classId}
          onChange={actions.changeClass}
        />
        {draft.raceId !== "golem" && (
          <PowerChoiceList
            label="Origem"
            name="Origem"
            errorId="origin-selection-error"
            error={getFieldErrors("escolha uma origem").join(" ")}
            emptyLabel="Selecione uma origem"
            allowEmpty={false}
            options={[...origins].sort((a, b) =>
              a.name.localeCompare(b.name, "pt-BR"),
            )}
            selected={draft.originId}
            onChange={actions.changeOrigin}
          />
        )}
        {draft.classId === "arcanist" && (
          <SelectField
            label="Caminho do Arcanista"
            errorId="arcanist-path-error"
            error={getFieldErrors("caminho").join(" ")}
            value={draft.classChoices.magicPath || ""}
            onChange={(event) =>
              actions.setNested("classChoices", "magicPath", event.target.value)
            }
          >
            <option value="">Selecione o caminho</option>
            {Object.entries(ARCANIST_PATH_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </SelectField>
        )}
      </SheetFieldGrid>

      <ClassSection character={character} />
      <RaceSection character={character} />
    </SheetSection>
  );
}

export default RaceClassOriginSection;

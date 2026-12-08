import SelectField from "@/components/SelectField";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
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
        <SelectField
          label={
            <>
              Raça
              <SourceBadge source={races[draft.raceId]?.source} />
            </>
          }
          errorId="race-selection-error"
          error={getFieldErrors("escolha uma raça").join(" ")}
          value={draft.raceId}
          onChange={(event) => actions.changeRace(event.target.value)}
        >
          {Object.values(races)
            .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
            .map((race) => (
              <option value={race.id} key={race.id}>
                {race.name}
              </option>
            ))}
        </SelectField>
        <SelectField
          label={
            <>
              Classe
              <SourceBadge source={classes[draft.classId]?.source} />
            </>
          }
          value={draft.classId}
          onChange={(event) => actions.changeClass(event.target.value)}
        >
          {sortedOptions(classes).map((characterClass) => (
            <option value={characterClass.id} key={characterClass.id}>
              {characterClass.name}
            </option>
          ))}
        </SelectField>
        {draft.raceId !== "golem" && (
          <SelectField
            label="Origem"
            errorId="origin-selection-error"
            error={getFieldErrors("escolha uma origem").join(" ")}
            value={draft.originId}
            onChange={(event) => actions.changeOrigin(event.target.value)}
          >
            <option value="">Selecione uma origem</option>
            {[...origins]
              .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
              .map((origin) => (
                <option value={origin.id} key={origin.id}>
                  {origin.name}
                </option>
              ))}
          </SelectField>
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

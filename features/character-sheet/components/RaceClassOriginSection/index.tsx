import { useState } from "react";

import ConfirmDialog from "@/components/ConfirmDialog";
import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import SelectField from "@/components/SelectField";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import ClassSkillGroups from "@/features/character-sheet/components/ClassSkillGroups";
import ClassSection from "@/features/character-sheet/components/ClassSection";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  getClassGuide,
  getOriginGuide,
  getRaceGuide,
} from "@/features/character-sheet/lib/choice-guide.ts";
import { sortedOptions } from "@/features/character-sheet/lib/creation-view.ts";
import { ARCANIST_PATH_LABELS } from "@/features/character-sheet/lib/rules/constants.ts";
import { ageAllowsOrigin } from "@/features/character-sheet/lib/rules/age.ts";
import { raceAllowsOrigin } from "@/features/character-sheet/lib/rules/choices.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";

import SheetSection, {
  SheetFieldGrid,
} from "@/features/character-sheet/components/SheetSection";

const raceOptions = sortedOptions(races).map((race) => ({
  ...race,
  guide: getRaceGuide(race.id),
}));

const classOptions = sortedOptions(classes).map((characterClass) => ({
  ...characterClass,
  guide: getClassGuide(characterClass.id),
}));

// Origens regionais mostram a região no nome (também vale para a busca).
const originOptions = origins
  .map((origin) => ({
    ...origin,
    name:
      origin.regional && origin.regions!.length
        ? `${origin.name} (${origin.regions!.join(", ")})`
        : origin.name,
    guide: getOriginGuide(origin.id),
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

function RaceClassOriginSection({
  character,
}: {
  character: CharacterCreation;
}) {
  const { draft, actions, getFieldErrors, progressionSummary } = character;
  // Classe escolhida à espera de confirmação, por apagar os níveis seguintes.
  const [pendingClassId, setPendingClassId] = useState("");
  const characterLevel = progressionSummary?.characterLevel ?? 1;

  function handleClassChange(classId: string) {
    if (characterLevel > 1 && classId !== draft.classId) {
      setPendingClassId(classId);
    } else {
      actions.changeClass(classId);
    }
  }

  return (
    <SheetSection
      title="Raça, classe e origem"
      description="Defina de onde veio e como enfrentará o mundo."
    >
      <CheckboxField
        checked={Boolean(draft.openRaces)}
        onChange={(checked) => actions.set("openRaces", checked)}
      >
        Raças abertas (regra opcional): aplique os modificadores de atributo da
        raça onde quiser
      </CheckboxField>
      <SheetFieldGrid>
        <PowerChoiceList
          label="Raça"
          name="Raça"
          allowEmpty={false}
          errorId="race-selection-error"
          error={getFieldErrors("race").join(" ")}
          options={raceOptions}
          selected={draft.raceId}
          onChange={actions.changeRace}
        />
        <PowerChoiceList
          label="Classe"
          name="Classe"
          errorId="class-selection-error"
          error={getFieldErrors("class").join(" ")}
          allowEmpty={false}
          options={classOptions}
          selected={draft.classId}
          onChange={handleClassChange}
        />
        {raceAllowsOrigin(draft.raceId) &&
          ageAllowsOrigin(draft.ageBracket) && (
            <PowerChoiceList
              label="Origem"
              name="Origem"
              errorId="origin-selection-error"
              error={getFieldErrors("origin").join(" ")}
              emptyLabel="Selecione uma origem"
              allowEmpty={false}
              options={originOptions}
              selected={draft.originId}
              onChange={actions.changeOrigin}
            />
          )}
        {draft.classId === "arcanist" && (
          <SelectField
            label="Caminho do Arcanista"
            errorId="arcanist-path-error"
            error={getFieldErrors("classPath").join(" ")}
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

      <ClassSkillGroups character={character} />
      <ClassSection character={character} />

      <ConfirmDialog
        open={Boolean(pendingClassId)}
        onOpenChange={() => setPendingClassId("")}
        title="Trocar a classe?"
        confirmLabel="Trocar classe"
        onConfirm={() => actions.changeClass(pendingClassId)}
        destructive
      >
        O personagem está no nível {characterLevel}. Trocar a classe do 1º nível
        apaga os níveis seguintes, com os poderes e as escolhas deles.
      </ConfirmDialog>
    </SheetSection>
  );
}

export default RaceClassOriginSection;

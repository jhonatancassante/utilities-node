import { useState } from "react";

import Button from "@/components/Button";
import FieldError from "@/components/FieldError";
import FieldGroup from "@/components/FieldGroup";
import CraftSpecializationField from "@/features/character-sheet/components/CraftSpecializationField";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import { getSkillName } from "@/features/character-sheet/lib/labels.js";

import SheetSection, {
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";
import styles from "./index.module.css";

function SkillPicker({ character }) {
  const { draft, actions, view, getFieldErrors } = character;
  const [usesSkillId, setUsesSkillId] = useState(null);
  const {
    classSkillRules,
    expectedClassSkills,
    fixedSkills,
    getUnavailableSkillIds,
    intelligenceCount,
    intelligenceOptions,
  } = view;

  return (
    <SheetSection
      step="04"
      title="Perícias"
      description="Treinamentos da classe e perícias adicionais por Inteligência."
    >
      <SheetSubSection>
        <Button
          type="button"
          variant="outline"
          onClick={() => setUsesSkillId("acrobatics")}
        >
          Consultar usos das perícias
        </Button>
        <h3>Perícias fixas da classe</h3>
        <div className={styles.pillList}>
          {fixedSkills.map((id) => (
            <button
              type="button"
              className={styles.pill}
              key={id}
              onClick={() => setUsesSkillId(id)}
              aria-label={`Ver usos de ${getSkillName(id)}`}
            >
              {getSkillName(id)}
            </button>
          ))}
        </div>
        {
          <CraftSpecializationField
            character={character}
            source={"fixedClassSkills"}
            selected={fixedSkills}
          />
        }
        <SheetHelper>
          Os poderes específicos da classe são escolhas de evolução. Esta ficha
          inicial representa o 1º nível, antes dessas escolhas.
        </SheetHelper>
        {classSkillRules?.chooseGroups?.map((group, index) => {
          const unavailableGroupSkills = getUnavailableSkillIds(
            "classSkillGroupSelections",
          );

          return (
            <FieldGroup
              key={index}
              legend={<>Perícia obrigatória {index + 1} — escolha uma opção</>}
            >
              <div className={styles.radioGroup}>
                {group.map((id) => (
                  <label key={id}>
                    <input
                      type="radio"
                      name={`class-skill-group-${index}`}
                      value={id}
                      checked={draft.classSkillGroupSelections?.[index] === id}
                      disabled={unavailableGroupSkills.includes(id)}
                      onChange={() =>
                        actions.setNested(
                          "classSkillGroupSelections",
                          index,
                          id,
                        )
                      }
                    />
                    {getSkillName(id)}
                  </label>
                ))}
              </div>
            </FieldGroup>
          );
        })}
        <FieldError id="class-skill-groups-error">
          {getFieldErrors("grupo obrigatório").join(" ")}
        </FieldError>
        <h3>
          Perícias adicionais da classe ({draft.classSkills.length}/
          {expectedClassSkills})
        </h3>
        <ToggleList
          name="Perícias da classe"
          options={(classSkillRules?.chooseFrom || []).map((id) => ({
            id,
            name: getSkillName(id),
          }))}
          selected={draft.classSkills}
          disabledIds={[
            ...getUnavailableSkillIds("classSkills"),
            ...(classSkillRules?.chooseGroups || []).flatMap((group, index) => {
              const groupSelection = draft.classSkillGroupSelections?.[index];

              if (groupSelection) {
                return [];
              }

              const selectedGroupSkill = group.find((id) =>
                draft.classSkills.includes(id),
              );

              return selectedGroupSkill
                ? group.filter((id) => id !== selectedGroupSkill)
                : [];
            }),
          ]}
          maxSelection={expectedClassSkills}
          onToggle={(id) => actions.changeArray("classSkills", id)}
        />
        {
          <CraftSpecializationField
            character={character}
            source={"classSkills"}
            selected={draft.classSkills}
          />
        }
        <FieldError id="class-skills-error">
          {getFieldErrors(
            "perícia(s) entre as opções da classe",
            "perícia(s) adicionais de inteligência",
            "perícia(s) selecionada(s) mais de uma vez",
          ).join(" ")}
        </FieldError>
        <h3>
          Perícias adicionais por Inteligência (
          {draft.intelligenceSkills.length}/{intelligenceCount})
        </h3>
        {intelligenceCount > 0 ? (
          <>
            <ToggleList
              name="Perícias de Inteligência"
              options={intelligenceOptions}
              selected={draft.intelligenceSkills}
              disabledIds={getUnavailableSkillIds("intelligenceSkills")}
              maxSelection={intelligenceCount}
              onToggle={(id) => actions.changeArray("intelligenceSkills", id)}
            />
            {
              <CraftSpecializationField
                character={character}
                source={"intelligenceSkills"}
                selected={draft.intelligenceSkills}
              />
            }
            <FieldError id="intelligence-skills-error">
              {getFieldErrors("inteligência concede").join(" ")}
            </FieldError>
          </>
        ) : (
          <SheetHelper>
            O modificador final de Inteligência não concede perícias adicionais.
          </SheetHelper>
        )}
      </SheetSubSection>
      {usesSkillId && (
        <SkillUsesModal
          initialSkillId={usesSkillId}
          onClose={() => setUsesSkillId(null)}
        />
      )}
    </SheetSection>
  );
}

export default SkillPicker;

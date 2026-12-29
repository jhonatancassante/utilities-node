"use client";

import { useState } from "react";

import FieldError from "@/components/FieldError";
import FieldGroup from "@/components/FieldGroup";
import CraftSpecializationField from "@/features/character-sheet/components/CraftSpecializationField";
import SkillInfoButton from "@/features/character-sheet/components/SkillInfoButton";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";
import SkillToggleList from "@/features/character-sheet/components/SkillToggleList";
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
  // Grupo obrigatório ainda sem escolha: se uma perícia dele já foi marcada nas
  // adicionais, as outras ficam guardadas para o grupo.
  const reservedSkillIds = (classSkillRules?.chooseGroups || []).flatMap(
    (group, index) => {
      if (draft.classSkillGroupSelections?.[index]) {
        return [];
      }

      const chosen = group.find((id) => draft.classSkills.includes(id));

      return chosen ? group.filter((id) => id !== chosen) : [];
    },
  );

  return (
    <SheetSection
      title="Perícias"
      description="Treinamentos da classe e perícias adicionais por Inteligência."
    >
      <SheetSubSection>
        <h3>Perícias fixas da classe</h3>
        <div className={styles.pillList}>
          {fixedSkills.map((id) => (
            <span className={styles.pill} key={id}>
              {getSkillName(id)}
              <SkillInfoButton
                inline
                label={getSkillName(id)}
                onClick={() => setUsesSkillId(id)}
              />
            </span>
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
                    <SkillInfoButton
                      inline
                      label={getSkillName(id)}
                      onClick={() => setUsesSkillId(id)}
                    />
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
        <SkillToggleList
          character={character}
          source="classSkills"

          name="Perícias da classe"
          options={(classSkillRules?.chooseFrom || []).map((id) => ({
            id,
            name: getSkillName(id),
            disabledReason: reservedSkillIds.includes(id)
              ? "Fica para a perícia obrigatória, que ainda falta escolher."
              : undefined,
          }))}
          selected={draft.classSkills}
          disabledIds={getUnavailableSkillIds("classSkills")}
          maxSelection={expectedClassSkills}
          onToggle={(id) => actions.changeArray("classSkills", id)}
          skillInfo
        />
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
            <SkillToggleList
              character={character}
              source="intelligenceSkills"

              name="Perícias de Inteligência"
              options={intelligenceOptions}
              selected={draft.intelligenceSkills}
              disabledIds={getUnavailableSkillIds("intelligenceSkills")}
              maxSelection={intelligenceCount}
              onToggle={(id) => actions.changeArray("intelligenceSkills", id)}
              skillInfo
            />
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
          skillId={usesSkillId}
          onClose={() => setUsesSkillId(null)}
        />
      )}
    </SheetSection>
  );
}

export default SkillPicker;

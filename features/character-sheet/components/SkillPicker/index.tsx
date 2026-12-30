"use client";

import { useState } from "react";

import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import CraftSpecializationField from "@/features/character-sheet/components/CraftSpecializationField";
import SkillInfoButton from "@/features/character-sheet/components/SkillInfoButton";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";
import SkillToggleList from "@/features/character-sheet/components/SkillToggleList";
import ToggleList from "@/features/character-sheet/components/ToggleList";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { skillOptions } from "@/features/character-sheet/lib/creation-view.ts";
import { getSkillName } from "@/features/character-sheet/lib/labels.ts";

import SheetSection, {
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

function SkillPicker({ character }: { character: CharacterCreation }) {
  const { draft, actions, view, validation, getFieldErrors } = character;
  const [usesSkillId, setUsesSkillId] = useState<string | null>(null);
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
        <div className="flex flex-wrap gap-2">
          {fixedSkills.map((id) => (
            <span
              className="inline-flex items-center rounded-full border pl-3 text-sm"
              key={id}
            >
              {getSkillName(id)}
              <SkillInfoButton
                label={getSkillName(id)}
                onClick={() => setUsesSkillId(id)}
              />
            </span>
          ))}
        </div>
        <CraftSpecializationField
          character={character}
          source={"fixedClassSkills"}
          selected={fixedSkills}
        />
        <SheetHelper>
          Os poderes específicos da classe são escolhas de evolução. Esta ficha
          inicial representa o 1º nível, antes dessas escolhas.
        </SheetHelper>
        {classSkillRules?.chooseGroups?.map((group, index) => {
          const unavailableGroupSkills = getUnavailableSkillIds(
            "classSkillGroupSelections",
          );

          return (
            <FieldSet
              key={index}
              className="gap-0"
              aria-describedby={
                getFieldErrors("classSkillGroups").length
                  ? "class-skill-groups-error"
                  : undefined
              }
            >
              <FieldLegend variant="label">
                Perícia obrigatória {index + 1} — escolha uma opção
              </FieldLegend>
              <RadioGroup
                className="gap-2 sm:grid-cols-2"
                value={draft.classSkillGroupSelections?.[index] ?? ""}
                onValueChange={(id: string) =>
                  actions.setNested("classSkillGroupSelections", index, id)
                }
              >
                {group.map((id) => (
                  <div className="flex items-center gap-1" key={id}>
                    <FieldLabel>
                      <Field orientation="horizontal">
                        <RadioGroupItem
                          value={id}
                          disabled={unavailableGroupSkills.includes(id)}
                        />
                        <FieldTitle>{getSkillName(id)}</FieldTitle>
                      </Field>
                    </FieldLabel>
                    <SkillInfoButton
                      label={getSkillName(id)}
                      onClick={() => setUsesSkillId(id)}
                    />
                  </div>
                ))}
              </RadioGroup>
            </FieldSet>
          );
        })}
        <FieldError id="class-skill-groups-error">
          {getFieldErrors("classSkillGroups").join(" ")}
        </FieldError>
        <h3>
          Perícias adicionais da classe ({draft.classSkills.length}/
          {expectedClassSkills})
        </h3>
        <SkillToggleList
          character={character}
          source="classSkills"
          name="Perícias da classe"
          error={getFieldErrors("classSkills").join(" ")}
          errorId="class-skills-error"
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
        <h3>
          Perícias adicionais por Inteligência (
          {draft.intelligenceSkills.length}/{intelligenceCount})
        </h3>
        {intelligenceCount > 0 ? (
          <SkillToggleList
            character={character}
            source="intelligenceSkills"
            name="Perícias de Inteligência"
            error={getFieldErrors("intelligenceSkills").join(" ")}
            errorId="intelligence-skills-error"
            options={intelligenceOptions}
            selected={draft.intelligenceSkills}
            disabledIds={getUnavailableSkillIds("intelligenceSkills")}
            maxSelection={intelligenceCount}
            onToggle={(id) => actions.changeArray("intelligenceSkills", id)}
            skillInfo
          />
        ) : (
          <SheetHelper>
            O modificador final de Inteligência não concede perícias adicionais.
          </SheetHelper>
        )}
      </SheetSubSection>
      {draft.classId === "rogue" && (
        <SheetSubSection>
          <h3>Especialista</h3>
          <SheetHelper>
            Escolha {Math.max(1, validation.attributes?.intelligence || 0)}{" "}
            perícia(s) nas quais o personagem já seja treinado.
          </SheetHelper>
          <ToggleList
            name="Perícias de Especialista"
            error={getFieldErrors("specialist").join(" ")}
            errorId="initial-specialist-error"
            options={skillOptions
              .filter(({ id }) => (validation.trainedSkills || []).includes(id))
              .map(({ id, name }) => ({ id, name }))}
            selected={draft.classFeatureChoices?.specialistSkillIds || []}
            maxSelection={Math.max(1, validation.attributes?.intelligence || 0)}
            onToggle={(id) =>
              actions.toggleClassFeatureValue("specialistSkillIds", id)
            }
          />
        </SheetSubSection>
      )}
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

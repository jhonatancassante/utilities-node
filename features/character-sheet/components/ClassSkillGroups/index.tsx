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
import SkillInfoButton from "@/features/character-sheet/components/SkillInfoButton";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import { getSkillName } from "@/features/character-sheet/lib/labels.ts";

import {
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

// Perícia obrigatória da classe (Luta ou Pontaria, no guerreiro). Fica junto da
// classe porque os poderes da origem e da raça, escolhidos antes da etapa de
// perícias, costumam exigi-la.
function ClassSkillGroups({ character }: { character: CharacterCreation }) {
  const { draft, actions, view, getFieldErrors } = character;
  const [usesSkillId, setUsesSkillId] = useState<string | null>(null);
  const errors = getFieldErrors("classSkillGroups");
  const groups = view.classSkillRules?.chooseGroups || [];

  if (groups.length === 0) {
    return null;
  }

  const unavailableSkillIds = view.getUnavailableSkillIds(
    "classSkillGroupSelections",
  );

  return (
    <SheetSubSection>
      <h3>Perícia obrigatória da classe</h3>
      <SheetHelper>
        As outras perícias da classe são escolhidas na etapa Perícias.
      </SheetHelper>
      {groups.map((group, index) => (
        <FieldSet
          key={index}
          className="gap-0"
          aria-describedby={
            errors.length ? "class-skill-groups-error" : undefined
          }
        >
          <FieldLegend variant="label">
            {group.map(getSkillName).join(" ou ")} — escolha uma opção
          </FieldLegend>
          <RadioGroup
            className="gap-2 sm:grid-cols-2"
            value={draft.classSkillGroupSelections[index] ?? ""}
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
                      disabled={unavailableSkillIds.includes(id)}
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
      ))}
      <FieldError id="class-skill-groups-error">{errors.join(" ")}</FieldError>
      {usesSkillId && (
        <SkillUsesModal
          skillId={usesSkillId}
          onClose={() => setUsesSkillId(null)}
        />
      )}
    </SheetSubSection>
  );
}

export default ClassSkillGroups;

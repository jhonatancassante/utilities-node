"use client";

import type { ComponentProps } from "react";
import { ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import PartnerPicker from "@/features/character-sheet/components/PartnerPicker";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";

type PartnersSectionProps = {
  progress: CharacterProgressionState;
  defaultOpen?: boolean;
};

// Parceiros e montarias da ficha: usados na Evolução e na etapa "Escolhas do
// nível" do modal de subir de nível (alguns parceiros exigem escolhas, como as
// perícias do Ajudante, e o modal só avança sem pendências).
function PartnersSection({
  progress,
  defaultOpen = true,
}: PartnersSectionProps) {
  const { draft, progression, onDevotionRestrictionChange } = progress;
  const shared: Omit<ComponentProps<typeof PartnerPicker>, "kind"> = {
    draft,
    level: progression.characterLevel || 1,
    classLevels: progression.classLevels || {},
    onChange: (next) => onDevotionRestrictionChange?.("partners", next),
    onOriginChange: (next) =>
      onDevotionRestrictionChange?.("originPartners", next),
    grantedEntries: (progression.partnerEntries || []).filter(
      (entry) => entry.fromGrant,
    ),
    grantedPartners: draft.grantedPartners || {},
    onGrantedChange: (next) =>
      onDevotionRestrictionChange?.("grantedPartners", next),
  };

  return (
    <Collapsible defaultOpen={defaultOpen} className="rounded-lg border">
      <h3>
        <CollapsibleTrigger
          render={
            <Button
              variant="ghost"
              className="group min-h-11 w-full justify-between px-4 font-semibold"
            />
          }
        >
          Parceiros e montaria
          <ChevronDownIcon className="text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
        </CollapsibleTrigger>
      </h3>
      <CollapsibleContent className="flex flex-col gap-5 p-4 pt-2">
        <PartnerPicker {...shared} kind="partner" />
        <PartnerPicker {...shared} kind="mount" />
      </CollapsibleContent>
    </Collapsible>
  );
}

export default PartnersSection;

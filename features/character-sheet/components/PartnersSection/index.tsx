"use client";

import { useId, useState, type ComponentProps } from "react";

import PartnerPicker from "@/features/character-sheet/components/PartnerPicker";

import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";

import styles from "./index.module.css";

type PartnersSectionProps = {
  progress: CharacterProgressionState;
  className?: string;
  defaultOpen?: boolean;
};

// Parceiros e montarias da ficha: usados na Evolução e na etapa "Escolhas do
// nível" do modal de subir de nível (alguns parceiros exigem escolhas, como as
// perícias do Ajudante, e o modal só avança sem pendências).
function PartnersSection({
  progress,
  className,
  defaultOpen = true,
}: PartnersSectionProps) {
  const bodyId = useId();
  const [isOpen, setIsOpen] = useState(defaultOpen);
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
    <div className={`${styles.section} ${className || ""}`}>
      <h3 className={styles.heading}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={bodyId}
          onClick={() => setIsOpen((current) => !current)}
        >
          <span>Parceiros e montaria</span>
          <i
            className={`fas ${isOpen ? "fa-chevron-up" : "fa-chevron-down"}`}
            aria-hidden="true"
          ></i>
        </button>
      </h3>
      {isOpen && (
        <div id={bodyId} className={styles.body}>
          <PartnerPicker {...shared} kind="partner" />
          <PartnerPicker {...shared} kind="mount" />
        </div>
      )}
    </div>
  );
}

export default PartnersSection;

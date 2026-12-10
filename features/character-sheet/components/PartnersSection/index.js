import PartnerPicker from "@/features/character-sheet/components/PartnerPicker";

// Parceiros e montarias da ficha: usados na Evolução e na etapa "Escolhas do
// nível" do modal de subir de nível (alguns parceiros exigem escolhas, como as
// perícias do Ajudante, e o modal só avança sem pendências).
function PartnersSection({ progress, className }) {
  const { draft, progression, onDevotionRestrictionChange } = progress;
  const shared = {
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
    <div className={className}>
      <h3>Parceiros e montaria</h3>
      <PartnerPicker {...shared} kind="partner" />
      <PartnerPicker {...shared} kind="mount" />
    </div>
  );
}

export default PartnersSection;

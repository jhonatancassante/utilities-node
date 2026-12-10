import { partnerList } from "@/features/character-sheet/lib/rules/data/partners.js";

export function isPartnerRequirementMet(
  partner,
  { deityId, classLevels, divineStatus },
) {
  const requirement = partner.requirement;

  if (!requirement) {
    return true;
  }

  return (
    (!requirement.deity || requirement.deity === deityId) &&
    (!requirement.classId || Boolean(classLevels[requirement.classId])) &&
    (!requirement.divineStatus || divineStatus > 0)
  );
}

// Parceiros ou montarias que ainda podem ser adicionados à ficha.
export function getAddablePartners({
  isMount,
  enabledSources,
  entries,
  deityId = null,
  classLevels = {},
  divineStatus = 0,
}) {
  return partnerList.filter(
    (partner) =>
      (partner.kind === "mount") === isMount &&
      !partner.originOnly &&
      enabledSources.includes(partner.source) &&
      !entries.some((entry) => entry.id === partner.id) &&
      isPartnerRequirementMet(partner, { deityId, classLevels, divineStatus }),
  );
}

export function newPartnerEntry(partnerId) {
  return { id: partnerId, skills: [], outsideLimit: false, mounted: false };
}

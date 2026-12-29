import { partnerList } from "@/features/character-sheet/lib/rules/data/partners.ts";
import type { PartnerSelection } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { isPartnerRequirementMet } from "@/features/character-sheet/lib/rules/partners.ts";

// Parceiros ou montarias que ainda podem ser adicionados à ficha.
export function getAddablePartners({
  isMount,
  enabledSources,
  entries,
  deityId = null,
  classLevels = {},
  divineStatus = 0,
}: {
  isMount: boolean;
  enabledSources: readonly string[];
  entries: readonly { id: string }[];
  deityId?: string | null;
  classLevels?: Record<string, number>;
  divineStatus?: number;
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

export function newPartnerEntry(partnerId: string): PartnerSelection {
  return { id: partnerId, skills: [], outsideLimit: false, mounted: false };
}

import { getDeityGuide } from "@/features/character-sheet/lib/choice-guide.ts";
import { canChooseDeity } from "@/features/character-sheet/lib/rules/choices.ts";
import type { CharacterDraft } from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";

const deityGuides = Object.fromEntries(
  Object.keys(deities).map((id) => [id, getDeityGuide(id)]),
);

// Lista de divindades da criação. `classIds` são as classes de devoção da
// ficha: só entra um deus aceito por todas. `onlyMajorGods` é filtro só de tela: some com os
// deuses menores, menos o já escolhido.
export function getDeityOptions({
  draft,
  classIds,
  onlyMajorGods = false,
}: {
  draft: CharacterDraft;
  classIds: string[];
  onlyMajorGods?: boolean;
}) {
  return Object.values(deities)
    .filter(
      (deity) => !onlyMajorGods || !deity.minor || deity.id === draft.deityId,
    )
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((deity) => {
      const eligibility = canChooseDeity({
        deityId: deity.id,
        raceId: draft.raceId,
        lineage: draft.raceSelections?.lineage,
        classIds,
        gender: draft.gender,
        // As caixas que confirmam estes dois só aparecem com o deus escolhido:
        // aqui eles não bloqueiam, a validação cobra depois.
        specialDevoteeGroup: deity.specialDevoteeGroup,
        lenaClericHasGivenBirth: true,
        openDevotions: Boolean(draft.openDevotions),
      });

      return {
        id: deity.id,
        name: deity.minor ? `${deity.name} (deus menor)` : deity.name,
        source: deity.source,
        guide: deityGuides[deity.id],
        disabled: !eligibility.eligible,
        unavailableReason: eligibility.eligible ? "" : eligibility.reason,
      };
    });
}

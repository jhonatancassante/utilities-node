import {
  buildCreationView,
  type ProgressionSummary,
} from "@/features/character-sheet/lib/creation-view.ts";
import {
  draftReducer,
  initialDraft,
  type CharacterDraft,
  type ClassChoices,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";

// Personagem no formato que `useCharacterDraft` entrega às telas e ao PDF: por
// padrão, uma maga humana de 1º nível. As demais opções alteram o rascunho.
export function makeSheetCharacter({
  progressionSummary = null,
  ...draftOverrides
}: Partial<CharacterDraft> & {
  progressionSummary?: ProgressionSummary | null;
} = {}) {
  const draft: CharacterDraft = {
    ...draftReducer(initialDraft, { type: "changeClass", classId: "arcanist" }),
    name: "Aelindra",
    baseAttributes: {
      strength: 0,
      dexterity: 1,
      constitution: 1,
      intelligence: 3,
      wisdom: 1,
      charisma: 0,
    },
    flexibleAttributes: ["intelligence", "dexterity", "wisdom"],
    versatilitySkills: ["athletics", "acrobatics"],
    classSkills: ["diplomacy", "perception"],
    intelligenceSkills: ["stealth", "insight", "investigation", "survival"],
    originSkills: ["medicine", "religion"],
    // Nenhuma regra lê `keyAttribute`; o tipo não o tem.
    classChoices: {
      magicPath: "wizard",
      keyAttribute: "intelligence",
    } as ClassChoices,
    equipment: {
      armorId: "",
      shieldId: "",
      items: [{ type: "weapon", id: "dagger", quantity: 1 }],
    },
    ...draftOverrides,
  };
  const character = {
    draft,
    validation: validateCharacterCreation(draft),
    selectedRace: races[draft.raceId],
    selectedClass: classes[draft.classId],
    selectedOrigin: origins.find(({ id }) => id === draft.originId),
    selectedDeity: deities[draft.deityId],
    progressionSummary,
  };

  return {
    ...character,
    view: buildCreationView(character),
    initialMoney: null,
  };
}

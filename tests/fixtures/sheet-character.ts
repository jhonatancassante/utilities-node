import { buildCreationView } from "@/features/character-sheet/lib/creation-view.js";
import {
  draftReducer,
  initialDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";

// Personagem no formato que `useCharacterDraft` entrega às telas e ao PDF: por
// padrão, uma maga humana de 1º nível. As demais opções alteram o rascunho.
export function makeSheetCharacter({
  progressionSummary = null,
  ...draftOverrides
} = {}) {
  const draft = {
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
    classChoices: { magicPath: "wizard", keyAttribute: "intelligence" },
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

import { serializeCharacter } from "@/features/character-sheet/lib/character-file.js";
import { initialDraft } from "@/features/character-sheet/lib/rules/creation-draft.js";

// Conteúdo de ficha válido (o mesmo JSON de "Exportar JSON") para os testes.
export function makeCharacterContent({ name = "Aelindra", draft = {} } = {}) {
  return JSON.parse(
    serializeCharacter({
      draft: { ...initialDraft, name, ...draft },
      progression: {
        levels: [{ classId: initialDraft.classId, featureChoices: {} }],
        classChoices: {},
      },
    }),
  );
}

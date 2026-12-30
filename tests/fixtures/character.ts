import { serializeCharacter } from "@/features/character-sheet/lib/character-file.ts";
import {
  initialDraft,
  type CharacterDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";

// Conteúdo de ficha válido (o mesmo JSON de "Exportar JSON") para os testes.
// Volta sem tipo de propósito: há testes que o estragam antes de enviar.
export function makeCharacterContent({
  name = "Aelindra",
  draft = {},
}: { name?: string; draft?: Partial<CharacterDraft> } = {}) {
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

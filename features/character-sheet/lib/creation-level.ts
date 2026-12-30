import { getAgeExtraLevels } from "@/features/character-sheet/lib/rules/age.ts";
import { MAX_CHARACTER_LEVEL } from "@/features/character-sheet/lib/rules/constants.ts";

// Nível que o personagem terá ao concluir a ficha. Durante a criação os níveis
// ainda não foram registrados (a evolução só recebe os níveis extras depois de
// concluir), então o passo a passo precisa partir do nível inicial escolhido
// mais os níveis extras da faixa etária. Ao editar uma ficha pronta vale o
// nível já registrado na evolução.
export function getCreationLevel({
  startLevel = 1,
  ageBracket,
  progressionLevel = null,
  editing = false,
}: {
  startLevel?: number | string;
  ageBracket?: string;
  progressionLevel?: number | null;
  editing?: boolean;
} = {}) {
  if (editing && progressionLevel) {
    return progressionLevel;
  }

  const level =
    Math.max(1, Number(startLevel) || 1) + getAgeExtraLevels(ageBracket);

  return Math.min(MAX_CHARACTER_LEVEL, level);
}

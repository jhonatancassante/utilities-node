import CheckboxField from "@/components/CheckboxField";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import {
  DISTINCTION_MINIMUM_LEVEL,
  distinctionList,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js";

import styles from "./index.module.css";

// Distinções conquistadas pelo personagem (Deuses e Heróis de Arton). A admissão é
// narrativa e decidida em jogo; aqui só se registra o resultado. Os poderes de
// cada distinção são escolhidos nos níveis, na categoria "Poder de distinção".
function DistinctionPicker({ progress }) {
  const { draft, progression, onDevotionRestrictionChange } = progress;
  const selected = draft.distinctionIds || [];
  const level = progression.characterLevel || 1;
  const canEarn = level >= DISTINCTION_MINIMUM_LEVEL;

  function toggle(distinctionId) {
    onDevotionRestrictionChange?.(
      "distinctionIds",
      selected.includes(distinctionId)
        ? selected.filter((id) => id !== distinctionId)
        : [...selected, distinctionId],
    );
  }

  return (
    <div className={styles.section}>
      <h3>Distinções</h3>
      <ProgressionNote>
        Distinções são poderes exclusivos de personagens veteranos (a partir do{" "}
        {DISTINCTION_MINIMUM_LEVEL}º nível). A admissão acontece na história e o
        mestre tem a palavra final; marque aqui as que o personagem conquistou.
        A Marca da Distinção vale de imediato, e os poderes são escolhidos nos
        níveis como “Poder de distinção”.
      </ProgressionNote>
      <div className={styles.list}>
        {distinctionList.map((distinction) => {
          const isSelected = selected.includes(distinction.id);

          return (
            <div key={distinction.id} className={styles.item}>
              <div className={styles.header}>
                <CheckboxField
                  variant="inline"
                  checked={isSelected}
                  disabled={!canEarn && !isSelected}
                  onChange={() => toggle(distinction.id)}
                >
                  {distinction.name}
                </CheckboxField>
                <SourceBadge source={distinction.source} />
              </div>
              <details>
                <summary>Admissão e Marca da Distinção</summary>
                <p>{distinction.summary}</p>
                <p>
                  <strong>Admissão.</strong> {distinction.admission}
                </p>
                <p>
                  <strong>{distinction.mark.name}.</strong>{" "}
                  {distinction.mark.description}
                </p>
              </details>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DistinctionPicker;

import Modal from "@/components/Modal";
import { getSkillUses } from "@/features/character-sheet/lib/rules/data/skill-uses.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

import styles from "./index.module.css";

function SkillUsesModal({
  skillId,
  onClose,
}: {
  skillId: string;
  onClose: () => void;
}) {
  const skill = skills[skillId];
  const uses = getSkillUses(skillId);

  return (
    <Modal title={`Usos de ${skill?.name || "perícia"}`} onClose={onClose} wide>
      {uses.length === 0 ? (
        <p className={styles.empty}>Sem usos cadastrados para esta perícia.</p>
      ) : (
        <ul className={styles.list}>
          {uses.map((use) => (
            <li className={styles.use} key={use.name}>
              <div className={styles.useHeader}>
                <strong>{use.name}</strong>
                {use.cd && (
                  <span className={styles.chip}>
                    {/^\d/.test(use.cd)
                      ? `CD ${use.cd}`
                      : use.cd.charAt(0).toUpperCase() + use.cd.slice(1)}
                  </span>
                )}
                {use.trainedOnly && (
                  <span className={styles.chip}>Apenas treinado</span>
                )}
              </div>
              <p>{use.summary}</p>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.note}>
        Resumo para consulta rápida, conferido com o Capítulo 2 do livro. As
        regras completas estão lá.
      </p>
    </Modal>
  );
}

export default SkillUsesModal;

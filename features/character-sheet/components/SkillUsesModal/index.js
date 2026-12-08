import { useState } from "react";

import Modal from "@/components/Modal";
import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import { getSkillUses } from "@/features/character-sheet/lib/rules/data/skill-uses.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";

import styles from "./index.module.css";

const skillOptions = Object.values(skills)
  .map(({ id, name }) => ({ id, name }))
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

function SkillUsesModal({ initialSkillId = "acrobatics", onClose }) {
  const [skillId, setSkillId] = useState(initialSkillId);
  const skill = skills[skillId];
  const uses = getSkillUses(skillId);

  return (
    <Modal title={`Usos de ${skill?.name || "perícia"}`} onClose={onClose} wide>
      <PowerChoiceList
        label="Perícia"
        name="Perícia"
        options={skillOptions}
        selected={skillId}
        allowEmpty={false}
        onChange={(id) => id && setSkillId(id)}
      />
      {uses.length === 0 ? (
        <p className={styles.empty}>Sem usos cadastrados para esta perícia.</p>
      ) : (
        <ul className={styles.list}>
          {uses.map((use) => (
            <li className={styles.use} key={use.name}>
              <div className={styles.useHeader}>
                <strong>{use.name}</strong>
                <span className={styles.chip}>CD {use.cd}</span>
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
        Resumo para consulta rápida. As regras completas estão no livro.
      </p>
    </Modal>
  );
}

export default SkillUsesModal;

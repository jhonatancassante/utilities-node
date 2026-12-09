import Modal from "@/components/Modal";
import { getPowerName } from "@/features/character-sheet/lib/labels.js";
import { getPowerDescription } from "@/features/character-sheet/lib/sheet-view.js";

import styles from "./index.module.css";

// Descrição completa de um poder, aberta pelo "?" das listas de poderes.
function PowerInfoModal({ powerId, description, onClose }) {
  const text = description || getPowerDescription(powerId);

  return (
    <Modal title={getPowerName(powerId)} onClose={onClose} wide>
      {text ? (
        <p className={styles.text}>{text}</p>
      ) : (
        <p className={styles.text}>Sem descrição cadastrada para este poder.</p>
      )}
    </Modal>
  );
}

export default PowerInfoModal;

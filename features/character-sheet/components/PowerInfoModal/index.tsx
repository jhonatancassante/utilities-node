import Modal from "@/components/Modal";
import { getPowerName } from "@/features/character-sheet/lib/labels.ts";
import { getPowerDescription } from "@/features/character-sheet/lib/sheet-view.ts";

import styles from "./index.module.css";

// Descrição completa de um poder, aberta pelo "?" das listas de poderes.
function PowerInfoModal({
  powerId,
  description,
  onClose,
}: {
  powerId: string;
  description?: string;
  onClose: () => void;
}) {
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

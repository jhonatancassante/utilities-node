import type { ReactNode } from "react";

import styles from "./index.module.css";

// Aviso com barra lateral usado ao longo da evolução do personagem.
function ProgressionNote({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>;
}

// Caixa que agrupa os campos de escolha de uma classe em um nível.
export function ClassChoiceFields({ children }: { children: ReactNode }) {
  return <div className={styles.classChoiceFields}>{children}</div>;
}

export default ProgressionNote;

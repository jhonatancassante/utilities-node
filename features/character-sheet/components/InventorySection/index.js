import { getErrorProps } from "@/features/character-sheet/components/SheetSection";

import FieldError from "@/components/FieldError";
import styles from "./index.module.css";

// Painel com título dentro do inventário ("Equipamento inicial da classe").
function InventorySection({ title, error, errorId, children }) {
  return (
    <section
      className={styles.section}
      {...getErrorProps(title, error, errorId)}
    >
      <h3>{title}</h3>
      {children}
      <FieldError id={errorId}>{error}</FieldError>
    </section>
  );
}

// Texto de apoio do inventário.
export function InventoryNote({ children }) {
  return <p className={styles.note}>{children}</p>;
}

// Grade de campos (duas colunas; uma no celular).
export function InventoryGrid({ children }) {
  return <div className={styles.grid}>{children}</div>;
}

export default InventorySection;

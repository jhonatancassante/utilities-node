import styles from "./index.module.css";

// Painel com título dentro do inventário ("Equipamento inicial da classe").
function InventorySection({ title, children }) {
  return (
    <section className={styles.section}>
      <h3>{title}</h3>
      {children}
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

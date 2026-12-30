// Gráfico de colunas simples, um mês por coluna.
import styles from "./index.module.css";

function MonthlyBars({
  items,
  ariaLabel,
}: {
  items: { key: string; label: string; value: number; highlight?: boolean }[];
  ariaLabel: string;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);
  const description = items
    .map((item) => `${item.label} ${item.value}`)
    .join(", ");

  return (
    <div
      className={styles.chart}
      role="img"
      aria-label={`${ariaLabel}: ${description}`}
    >
      {items.map((item) => (
        <div key={item.key} className={styles.column}>
          <span className={styles.value}>{item.value}</span>
          <div className={styles.barArea}>
            <div
              className={`${styles.bar} ${item.highlight ? styles.highlight : ""}`}
              style={{ height: `${Math.max((item.value / max) * 100, 2)}%` }}
            />
          </div>
          <span className={styles.label}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export default MonthlyBars;

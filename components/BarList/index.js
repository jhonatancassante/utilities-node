// components/BarList/index.js
// Lista de barras horizontais proporcionais ao maior valor.
import styles from "./index.module.css";

function BarList({ items, formatValue = (value) => value }) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ol className={styles.list}>
      {items.map((item) => (
        <li key={item.key} className={styles.item}>
          <div className={styles.header}>
            <span className={styles.label}>
              {item.icon && (
                <i className={`fas ${item.icon}`} aria-hidden="true"></i>
              )}
              {item.label}
            </span>
            <span className={styles.value}>{formatValue(item.value)}</span>
          </div>
          <div
            className={styles.track}
            role="progressbar"
            aria-label={item.label}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={item.value}
          >
            <div
              className={styles.bar}
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

export default BarList;

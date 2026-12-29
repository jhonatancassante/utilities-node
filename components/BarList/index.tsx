// Lista de barras horizontais proporcionais ao maior valor.
import type { ReactNode } from "react";

import styles from "./index.module.css";

function BarList({
  items,
  formatValue = (value) => value,
}: {
  items: { key: string; label: string; value: number; icon?: string }[];
  formatValue?: (value: number) => ReactNode;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ol className={styles.list}>
      {items.map((item) => (
        <li key={item.key}>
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

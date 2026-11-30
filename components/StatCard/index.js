// components/StatCard/index.js
// Cartão com um número em destaque, um rótulo e um ícone.
import styles from "./index.module.css";

function StatCard({ icon, value, label, hint }) {
  return (
    <div className={styles.card}>
      <span className={styles.icon} aria-hidden="true">
        <i className={`fas ${icon}`}></i>
      </span>
      <strong className={styles.value}>{value}</strong>
      <span className={styles.label}>{label}</span>
      {hint && <small className={styles.hint}>{hint}</small>}
    </div>
  );
}

export default StatCard;

import styles from "./index.module.css";

function PocketProgress({
  label,
  collected,
  total,
}: {
  label: string;
  collected: number;
  total: number;
}) {
  const percent = total > 0 ? Math.round((collected / total) * 100) : 0;

  return (
    <div className={styles.row}>
      <div className={styles.meta}>
        <span className={styles.label}>{label}</span>
        <span className={styles.count}>
          {collected}/{total}
        </span>
      </div>
      <div
        className={styles.bar}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={`Progresso: ${label}`}
      >
        <span style={{ width: `${percent}%` }}></span>
      </div>
    </div>
  );
}

export default PocketProgress;

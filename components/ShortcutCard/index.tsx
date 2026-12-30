// Atalho compacto (ícone + título) para uma ferramenta ou aplicação.
import Link from "next/link";

import styles from "./index.module.css";

function ShortcutCard({
  href,
  icon,
  title,
}: {
  href: string;
  icon: string;
  title: string;
}) {
  return (
    <Link href={href} className={styles.card}>
      <span className={styles.icon} aria-hidden="true">
        <i className={`fas ${icon}`}></i>
      </span>
      <span className={styles.title}>{title}</span>
    </Link>
  );
}

export default ShortcutCard;

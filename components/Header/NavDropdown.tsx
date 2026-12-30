// Item de navegação com link principal e botão que expande uma lista
// (Ferramentas e Entretenimento usam o mesmo componente).
import Link from "next/link";

import styles from "./index.module.css";

function NavDropdown({
  id,
  href,
  icon,
  label,
  isExpanded,
  pathname,
  items,
  onToggle,
  onNavigate,
}: {
  id: string;
  href: string;
  icon: string;
  label: string;
  isExpanded: boolean;
  pathname: string;
  items: readonly {
    slug: string;
    href: string;
    icon: string;
    title: string;
    isAvailable?: boolean;
  }[];
  onToggle: () => void;
  onNavigate: () => void;
}) {
  return (
    <li className={styles.group}>
      <div
        className={`${styles.splitItem} ${pathname.startsWith(href) ? styles.navItemActive : ""}`}
      >
        <Link
          href={href}
          className={styles.navItem}
          aria-current={pathname === href ? "page" : undefined}
          onClick={onNavigate}
        >
          <i className={`fas ${icon}`} aria-hidden="true"></i>
          {label}
        </Link>
        <button
          type="button"
          className={styles.chevronButton}
          aria-expanded={isExpanded}
          aria-controls={id}
          aria-label={`${isExpanded ? "Recolher" : "Expandir"} lista de ${label.toLowerCase()}`}
          onClick={onToggle}
        >
          <i className="fas fa-chevron-down" aria-hidden="true"></i>
        </button>
      </div>

      <ul
        id={id}
        className={`${styles.dropdown} ${isExpanded ? styles.dropdownOpen : ""}`}
      >
        {items.map((item) => (
          <li key={item.slug}>
            {item.isAvailable === false ? (
              <span
                className={`${styles.toolItem} ${styles.toolItemSoon}`}
                aria-disabled="true"
              >
                <i className={`fas ${item.icon}`} aria-hidden="true"></i>
                <span>{item.title}</span>
                <small className={styles.soonTag}>Em breve</small>
              </span>
            ) : (
              <Link
                href={item.href}
                className={styles.toolItem}
                aria-current={pathname === item.href ? "page" : undefined}
                onClick={onNavigate}
              >
                <i className={`fas ${item.icon}`} aria-hidden="true"></i>
                <span>{item.title}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </li>
  );
}

export default NavDropdown;

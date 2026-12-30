// Avatar do usuário logado e o menu da conta (perfil, administração, tema, sair).
import Image from "next/image";
import Link from "next/link";

import ThemeToggle from "@/components/ThemeToggle";
import type { CurrentUser } from "@/lib/client/api.ts";
import { hasAdminAccess } from "@/models/authorization.ts";
import styles from "./index.module.css";

function getInitials(username: string) {
  const parts = username.split(/[-_]+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (initials || username.slice(0, 2)).toUpperCase();
}

function AccountMenu({
  user,
  isOpen,
  onToggle,
  onNavigate,
  onLogout,
}: {
  user: CurrentUser;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: () => void;
  onLogout: () => void;
}) {
  return (
    <div className={styles.accountMenu}>
      <button
        type="button"
        className={styles.avatar}
        aria-label={`Abrir menu da conta de ${user.username}`}
        aria-expanded={isOpen}
        aria-controls="account-menu"
        onClick={onToggle}
      >
        {user.profile_photo_url ? (
          <Image
            className={styles.avatarPhoto}
            src={user.profile_photo_url}
            alt=""
            width={42}
            height={42}
            loading="eager"
            unoptimized
          />
        ) : (
          getInitials(user.username)
        )}
      </button>
      <div
        id="account-menu"
        className={`${styles.accountDropdown} ${isOpen ? styles.accountDropdownOpen : ""}`}
      >
        <span className={styles.accountName}>{user.username}</span>
        <Link
          href="/profile"
          className={styles.accountItem}
          onClick={onNavigate}
        >
          <i className="fas fa-user" aria-hidden="true"></i>
          Meu perfil
        </Link>
        {hasAdminAccess(user) && (
          <Link
            href="/admin"
            className={styles.accountItem}
            onClick={onNavigate}
          >
            <i className="fas fa-shield-alt" aria-hidden="true"></i>
            Administração
          </Link>
        )}
        <div className={styles.themeItem}>
          <ThemeToggle />
        </div>
        <button type="button" className={styles.accountItem} onClick={onLogout}>
          <i className="fas fa-sign-out-alt" aria-hidden="true"></i>
          Sair
        </button>
      </div>
    </div>
  );
}

export default AccountMenu;

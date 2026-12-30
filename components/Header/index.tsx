"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import StatusMessage from "@/components/StatusMessage";
import ThemeToggle from "@/components/ThemeToggle";
import site from "@/configs/site.ts";
import { tools, TOOLS_BASE_PATH } from "@/configs/tools.ts";
import {
  getVisibleEntertainmentApps,
  ENTERTAINMENT_BASE_PATH,
} from "@/configs/entertainment.ts";
import useUser from "@/hooks/use-user.ts";
import session from "@/lib/client/session.ts";
import AccountMenu from "./AccountMenu.tsx";
import AuthLinks from "./AuthLinks.tsx";
import NavDropdown from "./NavDropdown.tsx";
import useHeaderMenus, {
  MENU,
  SECTION,
  type Menu,
} from "./use-header-menus.ts";
import styles from "./index.module.css";

function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [logoutError, setLogoutError] = useState<{
    id: number;
    message: string;
  } | null>(null);
  const { user, clearUser } = useUser();
  const {
    headerRef,
    openMenu,
    expandedSection,
    closeMenus,
    toggleMenu,
    toggleSection,
  } = useHeaderMenus();

  const isMobileOpen = openMenu === MENU.mobile;
  const isAccountOpen = openMenu === MENU.account;
  const visibleTools = tools.filter(
    (tool) =>
      !tool.requiredFeature || user?.features?.includes(tool.requiredFeature),
  );

  function handleToggleMenu(menu: Menu) {
    toggleMenu(menu);
    setLogoutError(null);
  }

  async function handleLogout() {
    try {
      await session.logout();
      await clearUser();
      closeMenus();
      router.push("/login");
    } catch (error) {
      setLogoutError({ id: Date.now(), message: (error as Error).message });
    }
  }

  return (
    <header className={styles.header} ref={headerRef}>
      <div className={styles.content}>
        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={isMobileOpen}
          aria-controls="main-nav"
          aria-label={isMobileOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => handleToggleMenu(MENU.mobile)}
        >
          <i
            className={`fas ${isMobileOpen ? "fa-times" : "fa-bars"}`}
            aria-hidden="true"
          ></i>
        </button>

        <Link href="/" className={styles.brand} onClick={closeMenus}>
          <i className="fas fa-tools" aria-hidden="true"></i>
          <span>{site.name}</span>
        </Link>

        <nav
          id="main-nav"
          aria-label="Principal"
          className={`${styles.nav} ${isMobileOpen ? styles.navOpen : ""}`}
        >
          <ul className={styles.navList}>
            <li>
              <NavLink
                href="/"
                active={pathname === "/"}
                onNavigate={closeMenus}
              >
                <i className="fas fa-home" aria-hidden="true"></i>
                Início
              </NavLink>
            </li>

            <NavDropdown
              id="tools-menu"
              href={TOOLS_BASE_PATH}
              icon="fa-briefcase"
              label="Ferramentas"
              isExpanded={expandedSection === SECTION.tools}
              pathname={pathname}
              items={visibleTools}
              onToggle={() => toggleSection(SECTION.tools)}
              onNavigate={closeMenus}
            />

            <NavDropdown
              id="entertainment-menu"
              href={ENTERTAINMENT_BASE_PATH}
              icon="fa-gamepad"
              label="Entretenimento"
              isExpanded={expandedSection === SECTION.entertainment}
              pathname={pathname}
              items={getVisibleEntertainmentApps(user)}
              onToggle={() => toggleSection(SECTION.entertainment)}
              onNavigate={closeMenus}
            />

            {pathname === "/status" && (
              <li>
                <NavLink href="/status" active onNavigate={closeMenus}>
                  Status
                </NavLink>
              </li>
            )}

            {user === null && <AuthLinks onNavigate={closeMenus} asListItems />}
          </ul>
        </nav>

        <div className={styles.actions}>
          {user === null && (
            <div className={styles.accountActions}>
              <AuthLinks onNavigate={closeMenus} />
            </div>
          )}

          {user && (
            <AccountMenu
              user={user}
              isOpen={isAccountOpen}
              onToggle={() => handleToggleMenu(MENU.account)}
              onNavigate={closeMenus}
              onLogout={handleLogout}
            />
          )}

          {user === null && <ThemeToggle />}
        </div>
      </div>
      {logoutError && (
        <StatusMessage type="error" resetKey={logoutError.id}>
          {logoutError.message}
        </StatusMessage>
      )}
    </header>
  );
}

function NavLink({
  href,
  active,
  onNavigate,
  children,
}: {
  href: string;
  active: boolean;
  onNavigate: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`${styles.navItem} ${active ? styles.navItemActive : ""}`}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
    >
      {children}
    </Link>
  );
}

export default Header;

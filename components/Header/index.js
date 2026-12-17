import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import StatusMessage from "@/components/StatusMessage";
import ThemeToggle from "@/components/ThemeToggle";
import headConfigs from "@/configs/head.js";
import { tools, TOOLS_BASE_PATH } from "@/configs/tools.js";
import {
  getVisibleEntertainmentApps,
  ENTERTAINMENT_BASE_PATH,
} from "@/configs/entertainment.js";
import useUser from "@/hooks/use-user.js";
import session from "@/lib/client/session.js";
import AccountMenu from "./AccountMenu.js";
import AuthLinks from "./AuthLinks.js";
import NavDropdown from "./NavDropdown.js";
import useHeaderMenus, { MENU, SECTION } from "./use-header-menus.js";
import styles from "./index.module.css";

function Header() {
  const router = useRouter();
  const [logoutError, setLogoutError] = useState(null);
  const { user, clearUser } = useUser();
  const {
    headerRef,
    openMenu,
    expandedSection,
    closeMenus,
    toggleMenu,
    toggleSection,
  } = useHeaderMenus(router);

  const isMobileOpen = openMenu === MENU.mobile;
  const isAccountOpen = openMenu === MENU.account;
  const visibleTools = tools
    .filter(
      (tool) =>
        !tool.requiredFeature || user?.features?.includes(tool.requiredFeature),
    )
    .map((tool) => ({ ...tool, isAvailable: Boolean(tool.isAvailable) }));

  function handleToggleMenu(menu) {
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
      setLogoutError({ id: Date.now(), message: error.message });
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
          <span>{headConfigs.appName}</span>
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
                active={router.pathname === "/"}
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
              collapsedLabel="Expandir lista de ferramentas"
              expandedLabel="Recolher lista de ferramentas"
              isRoute={router.pathname.startsWith(TOOLS_BASE_PATH)}
              isExpanded={expandedSection === SECTION.tools}
              pathname={router.pathname}
              asPath={router.asPath}
              items={visibleTools}
              onToggle={() => toggleSection(SECTION.tools)}
              onNavigate={closeMenus}
            />

            <NavDropdown
              id="entertainment-menu"
              href={ENTERTAINMENT_BASE_PATH}
              icon="fa-gamepad"
              label="Entretenimento"
              collapsedLabel="Expandir lista de entretenimento"
              expandedLabel="Recolher lista de entretenimento"
              isRoute={router.pathname.startsWith(ENTERTAINMENT_BASE_PATH)}
              isExpanded={expandedSection === SECTION.entertainment}
              pathname={router.pathname}
              asPath={router.asPath}
              items={getVisibleEntertainmentApps(user)}
              onToggle={() => toggleSection(SECTION.entertainment)}
              onNavigate={closeMenus}
            />

            {router.pathname === "/status" && (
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

function NavLink({ href, active, onNavigate, children }) {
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

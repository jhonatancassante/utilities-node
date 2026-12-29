// Estado dos menus do cabeçalho: mobile, conta e as listas expansíveis de
// ferramentas e entretenimento. Fecha ao apertar Esc e ao
// clicar fora do cabeçalho; ao trocar de página, o cabeçalho é montado de novo.
import { useCallback, useEffect, useRef, useState } from "react";

export const MENU = Object.freeze({
  mobile: "mobile",
  account: "account",
});

export const SECTION = Object.freeze({
  tools: "tools",
  entertainment: "entertainment",
});

export type Menu = keyof typeof MENU;
type Section = keyof typeof SECTION;

function useHeaderMenus() {
  const headerRef = useRef<HTMLElement>(null);
  const [openMenu, setOpenMenu] = useState<Menu | null>(null);
  const [expandedSection, setExpandedSection] = useState<Section | null>(null);

  const closeMenus = useCallback(() => {
    setOpenMenu(null);
    setExpandedSection(null);
  }, []);

  useEffect(() => {
    if (!openMenu && !expandedSection) {
      return undefined;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        closeMenus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [openMenu, expandedSection, closeMenus]);

  function toggleMenu(menu: Menu) {
    setOpenMenu((current) => (current === menu ? null : menu));
    if (menu === MENU.mobile && openMenu === MENU.mobile) {
      setExpandedSection(null);
    }
  }

  function toggleSection(section: Section) {
    setExpandedSection((current) => (current === section ? null : section));
  }

  return {
    headerRef,
    openMenu,
    expandedSection,
    closeMenus,
    toggleMenu,
    toggleSection,
  };
}

export default useHeaderMenus;

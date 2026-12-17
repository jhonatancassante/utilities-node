// components/Header/use-header-menus.js
// Estado dos menus do cabeçalho: menu mobile, conta e as listas expansíveis
// de ferramentas e entretenimento. Fecha tudo ao trocar de rota, ao apertar
// Esc e ao clicar fora do cabeçalho.
import { useCallback, useEffect, useRef, useState } from "react";

export const MENU = Object.freeze({
  mobile: "mobile",
  account: "account",
});

export const SECTION = Object.freeze({
  tools: "tools",
  entertainment: "entertainment",
});

function useHeaderMenus(router) {
  const headerRef = useRef(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [expandedSection, setExpandedSection] = useState(null);

  const closeMenus = useCallback(() => {
    setOpenMenu(null);
    setExpandedSection(null);
  }, []);

  useEffect(() => {
    router.events.on("routeChangeStart", closeMenus);
    return () => router.events.off("routeChangeStart", closeMenus);
  }, [router.events, closeMenus]);

  useEffect(() => {
    if (!openMenu && !expandedSection) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeMenus();
      }
    }

    function handlePointerDown(event) {
      if (!headerRef.current?.contains(event.target)) {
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

  function toggleMenu(menu) {
    setOpenMenu((current) => (current === menu ? null : menu));
    if (menu === MENU.mobile && openMenu === MENU.mobile) {
      setExpandedSection(null);
    }
  }

  function toggleSection(section) {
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

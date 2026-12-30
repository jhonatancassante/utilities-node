"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

import Hint from "@/components/Hint";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

const STORAGE_KEY = "theme";

// A fonte da verdade é o atributo data-theme em <html>, aplicado antes da
// primeira pintura pelo script do app/layout.tsx (a partir do localStorage).
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getSnapshot = () =>
  document.documentElement.getAttribute("data-theme") || "light";

// No servidor o tema é desconhecido; o ícone é corrigido após a hidratação.
const getServerSnapshot = () => "light";

function setTheme(theme: "light" | "dark") {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Armazenamento indisponível: o tema vale apenas nesta sessão.
  }
}

const useIsDark = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) === "dark";

// Botão do cabeçalho, para quem não entrou na conta.
function ThemeToggle() {
  const isDark = useIsDark();

  return (
    <Hint label="Alternar tema">
      <Button
        variant="ghost"
        size="icon-lg"
        className="rounded-full hover:bg-white/15 hover:text-header-text dark:hover:bg-white/15"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label="Tema escuro"
        aria-pressed={isDark}
      >
        {isDark ? <Sun /> : <Moon />}
      </Button>
    </Hint>
  );
}

// O mesmo, como item do menu da conta. Mostra o tema que o clique ativa.
export function ThemeMenuItem() {
  const isDark = useIsDark();

  return (
    <DropdownMenuItem
      closeOnClick={false}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun /> : <Moon />}
      {isDark ? "Tema claro" : "Tema escuro"}
    </DropdownMenuItem>
  );
}

export default ThemeToggle;

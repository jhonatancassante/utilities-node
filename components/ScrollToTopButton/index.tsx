"use client";

import { useSyncExternalStore } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "cn";

import Hint from "@/components/Hint";
import { Button } from "@/components/ui/button";

// Distância rolada (em pixels) a partir da qual o botão aparece.
const SHOW_AFTER_SCROLL = 400;

function subscribe(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  window.addEventListener("resize", callback);

  return () => {
    window.removeEventListener("scroll", callback);
    window.removeEventListener("resize", callback);
  };
}

function getSnapshot() {
  return window.scrollY > SHOW_AFTER_SCROLL;
}

function getServerSnapshot() {
  return false;
}

function ScrollToTopButton({
  label = "Voltar ao topo da página",
}: {
  label?: string;
}) {
  const isVisible = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  function handleClick() {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <Hint label={label}>
      <Button
        variant="outline"
        size="icon-lg"
        className={cn(
          "fixed right-6 bottom-6 z-30 size-11 rounded-full bg-card text-primary shadow-md transition-all max-md:right-4 max-md:bottom-4 print:hidden",
          // Acima da barra de botões do `FormActions`, que também fica no pé da tela.
          "[body:has([data-slot=form-actions])_&]:bottom-24",
          !isVisible && "invisible translate-y-3 opacity-0",
        )}
        onClick={handleClick}
        aria-label={label}
      >
        <ArrowUp />
      </Button>
    </Hint>
  );
}

export default ScrollToTopButton;

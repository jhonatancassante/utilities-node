import { useEffect, useEffectEvent, type RefObject } from "react";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusable(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) =>
      element.offsetParent !== null || element === document.activeElement,
  );
}

// Foco de um diálogo modal: ao abrir, leva o foco para o diálogo (o leitor de
// tela anuncia o título); mantém o Tab dentro dele; ao fechar, devolve o foco
// a quem o abriu. `onEscape` é opcional; um Escape que já foi tratado por um
// campo interno (por exemplo, uma lista aberta) não chega a ele.
export default function useDialogFocus(
  dialogRef: RefObject<HTMLElement | null>,
  { onEscape }: { onEscape?: () => void } = {},
) {
  // Lido no momento do evento: mudar de função não reinicia o foco do diálogo.
  const handleEscape = useEffectEvent((event: KeyboardEvent) => {
    const hasOpenPopup = dialogRef.current!.querySelector(
      "[aria-expanded='true']",
    );

    if (onEscape && !event.defaultPrevented && !hasOpenPopup) {
      event.preventDefault();
      onEscape();
    }
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;

    if (dialog) {
      dialog.focus({ preventScroll: true });
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (!dialogRef.current) {
        return;
      }

      // Um diálogo aberto por cima (por exemplo, um modal dentro do assistente)
      // cuida das próprias teclas.
      const targetDialog = (event.target as Element | null)?.closest?.(
        "[role='dialog'], [role='alertdialog']",
      );

      if (targetDialog && targetDialog !== dialogRef.current) {
        return;
      }

      if (event.key === "Escape") {
        handleEscape(event);
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = getFocusable(dialogRef.current);

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement;
      const outside = !dialogRef.current.contains(active);

      if (
        event.shiftKey &&
        (active === first || active === dialogRef.current || outside)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      if (opener instanceof HTMLElement && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [dialogRef]);
}

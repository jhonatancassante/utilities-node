"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

import useDialogFocus from "@/hooks/use-dialog-focus.ts";
import styles from "./index.module.css";

function Modal({
  title,
  children,
  onClose,
  wide = false,
  closeOnBackdrop = true,
  closeOnEscape = true,
  showCloseButton = true,
}: {
  title: ReactNode;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
}) {
  const dialogRef = useRef<HTMLElement>(null);
  const titleId = useId();

  useDialogFocus(dialogRef);

  useEffect(() => {
    if (!closeOnEscape) {
      return undefined;
    }

    function handleKeyDown(event: KeyboardEvent) {
      // Um diálogo aberto por cima (o recorte da foto) trata o próprio Escape.
      const targetDialog = (event.target as Element | null)?.closest?.(
        "[role='dialog']",
      );

      if (
        event.key === "Escape" &&
        (!targetDialog || targetDialog === dialogRef.current)
      ) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeOnEscape, onClose]);

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className={styles.modal + (wide ? " " + styles.wide : "")}
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className={styles.header}>
          <h2 id={titleId}>{title}</h2>
          {showCloseButton && (
            <button type="button" onClick={onClose} aria-label="Fechar modal">
              <i className="fas fa-times" aria-hidden="true"></i>
            </button>
          )}
        </div>
        {children}
      </section>
    </div>
  );
}

export default Modal;

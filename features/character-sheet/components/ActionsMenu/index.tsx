"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Menu, X, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import styles from "./index.module.css";

export type ActionItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  expanded?: boolean;
};

// Menu de ações para telas estreitas: um botão que abre uma lista de ações.
// Segue o padrão de "disclosure": o botão informa se está aberto, `Esc` e um
// clique fora fecham, e o foco volta ao botão.
function ActionsMenu({
  label = "Ações",
  items,
}: {
  label?: string;
  items: ActionItem[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node | null)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.root} ref={rootRef}>
      <Button
        ref={toggleRef}
        variant="outline"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X /> : <Menu />}
        {label}
      </Button>
      {open && (
        <ul className={styles.list} id={listId}>
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={styles.item}
                disabled={item.disabled}
                aria-expanded={item.expanded}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
              >
                <item.icon />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ActionsMenu;

"use client";

import { useEffect, useId, useRef, useState } from "react";

import Button from "@/components/Button";

import styles from "./index.module.css";

// Menu de ações para telas estreitas: um botão que abre uma lista de ações.
// Segue o padrão de "disclosure": o botão informa se está aberto, `Esc` e um
// clique fora fecham, e o foco volta ao botão.
// `items`: [{ id, label, icon, onClick, disabled, expanded }]
function ActionsMenu({ label = "Ações", items }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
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
        icon={open ? "fa-times" : "fa-bars"}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
      >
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
                <i className={`fas ${item.icon}`} aria-hidden="true"></i>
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

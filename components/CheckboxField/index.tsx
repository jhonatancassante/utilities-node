"use client";

import { useId, type ComponentProps } from "react";

import styles from "./index.module.css";

// Interruptor (checkbox com `role="switch"`). `variant="card"` desenha a caixa
// completa; `variant="inline"` é a versão compacta, sem moldura, para listas
// curtas. `hint` é uma dica que aparece ao passar o mouse e que leitores de
// tela leem como descrição. As demais propriedades vão direto para o `<input>`.
function CheckboxField({
  checked,
  disabled = false,
  variant = "card",
  hint,
  children,
  ...inputProps
}: ComponentProps<"input"> & {
  variant?: "card" | "inline";
  hint?: string;
}) {
  const hintId = useId();
  const classNames = [
    styles.option,
    variant === "inline" ? styles.inline : styles.card,
    checked && variant === "card" ? styles.selected : "",
    disabled && variant === "card" ? styles.disabled : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label className={classNames} title={hint}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        aria-describedby={hint ? hintId : undefined}
        {...inputProps}
      />
      <span className={styles.track} aria-hidden="true" />
      <span>{children}</span>
      {hint && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
    </label>
  );
}

export default CheckboxField;

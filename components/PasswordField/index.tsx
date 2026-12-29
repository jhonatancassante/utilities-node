"use client";

import { useState, type ComponentProps, type ReactNode } from "react";

import FieldError from "@/components/FieldError";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

// Campo de senha com botão de mostrar/ocultar, mensagem de erro e dica.
// `error` deve vir vazio enquanto o campo não deve exibir erro (ex.: antes de
// ser tocado). `toggleSubject` completa o rótulo do botão ("Mostrar ...").
function PasswordField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error = "",
  hint,
  autoComplete = "new-password",
  placeholder,
  toggleSubject = "senha",
  disabled = false,
  required = false,
}: Pick<
  ComponentProps<"input">,
  | "value"
  | "onChange"
  | "onBlur"
  | "autoComplete"
  | "placeholder"
  | "disabled"
  | "required"
> & {
  id: string;
  label: ReactNode;
  error?: string | null;
  hint?: ReactNode;
  toggleSubject?: string;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={styles.field}>
      <label className={shared.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.wrapper}>
        <input
          className={`${shared.input} ${styles.input} ${error ? styles.invalid : ""}`}
          id={id}
          name={id}
          type={isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          disabled={disabled}
          required={required}
        />
        <button
          className={styles.toggle}
          type="button"
          aria-label={`${isVisible ? "Ocultar" : "Mostrar"} ${toggleSubject}`}
          aria-pressed={isVisible}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setIsVisible((visible) => !visible)}
          disabled={disabled}
        >
          <i
            className={`fas ${isVisible ? "fa-eye-slash" : "fa-eye"}`}
            aria-hidden="true"
          ></i>
        </button>
      </div>
      <FieldError id={errorId}>{error}</FieldError>
      {hint && (
        <small className={styles.hint} id={hintId}>
          {hint}
        </small>
      )}
    </div>
  );
}

export default PasswordField;

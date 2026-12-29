import type { ComponentProps, ReactNode } from "react";

import FieldError from "@/components/FieldError";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

// Campo de texto das telas de conta (login, cadastro, perfil e edição de
// usuário), com o mesmo visual do PasswordField. As demais propriedades vão
// direto para o `<input>`.
function AccountField({
  id,
  label,
  error = "",
  hint,
  ...inputProps
}: ComponentProps<"input"> & {
  id: string;
  label: ReactNode;
  error?: string | null;
  hint?: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label className={shared.label} htmlFor={id}>
        {label}
      </label>
      <input
        className={`${shared.input} ${styles.input} ${error ? styles.invalid : ""}`}
        id={id}
        name={id}
        type="text"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        {...inputProps}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
      {hint && (
        <small className={styles.hint} id={`${id}-hint`}>
          {hint}
        </small>
      )}
    </div>
  );
}

export default AccountField;

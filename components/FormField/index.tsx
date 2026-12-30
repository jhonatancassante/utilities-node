import type { ReactNode } from "react";

import FieldError from "@/components/FieldError";

import styles from "./index.module.css";

// Estrutura comum dos campos de formulário: rótulo, controle e mensagem de
// erro. Use por meio de SelectField, TextField, NumberField; `compact` serve
// para campos dentro de cartões e listas, onde o espaçamento é menor.
// O que todo campo com rótulo aceita, além das propriedades do próprio controle.
export type FieldProps = {
  label: ReactNode;
  error?: string | null;
  errorId?: string;
  compact?: boolean;
};

function FormField({
  label,
  error,
  errorId,
  compact = false,
  className = "",
  children,
}: FieldProps & { className?: string; children: ReactNode }) {
  const classNames = [styles.field, compact ? styles.compact : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <label className={classNames}>
      <span>{label}</span>
      {children}
      <FieldError id={errorId}>{error}</FieldError>
    </label>
  );
}

export default FormField;

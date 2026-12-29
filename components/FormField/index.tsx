import FieldError from "@/components/FieldError";

import styles from "./index.module.css";

// Estrutura comum dos campos de formulário: rótulo, controle e mensagem de
// erro. Use por meio de SelectField, TextField, NumberField; `compact` serve
// para campos dentro de cartões e listas, onde o espaçamento é menor.
function FormField({
  label,
  error,
  errorId,
  compact = false,
  className = "",
  children,
}) {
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

import styles from "./index.module.css";

// Interruptor (checkbox com `role="switch"`). `variant="card"` desenha a caixa
// completa; `variant="inline"` é a versão compacta, sem moldura, para listas
// curtas. As demais propriedades vão direto para o `<input>`.
function CheckboxField({
  checked,
  disabled = false,
  variant = "card",
  children,
  ...inputProps
}) {
  const classNames = [
    styles.option,
    variant === "inline" ? styles.inline : styles.card,
    checked && variant === "card" ? styles.selected : "",
    disabled && variant === "card" ? styles.disabled : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label className={classNames}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        {...inputProps}
      />
      <span className={styles.track} aria-hidden="true" />
      <span>{children}</span>
    </label>
  );
}

export default CheckboxField;

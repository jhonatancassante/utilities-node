import styles from "./index.module.css";

// Grupo de campos (`<fieldset>` com `<legend>`). `variant="boxed"` desenha uma
// moldura ao redor, em linha; o padrão é um grupo sem moldura.
function FieldGroup({ legend, variant = "plain", className = "", children }) {
  const classNames = [
    styles.group,
    variant === "boxed" ? styles.boxed : styles.plain,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <fieldset className={classNames}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}

export default FieldGroup;

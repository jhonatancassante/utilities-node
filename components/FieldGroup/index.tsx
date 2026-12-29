import type { ComponentProps, ReactNode } from "react";

import styles from "./index.module.css";

// Grupo de campos (`<fieldset>` com `<legend>`). `variant="boxed"` desenha uma
// moldura ao redor, em linha; o padrão é um grupo sem moldura.
function FieldGroup({
  legend,
  variant = "plain",
  className = "",
  children,
  ...props
}: ComponentProps<"fieldset"> & {
  legend: ReactNode;
  variant?: "plain" | "boxed";
}) {
  const classNames = [
    variant === "boxed" ? styles.boxed : styles.plain,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <fieldset className={classNames} {...props}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}

export default FieldGroup;

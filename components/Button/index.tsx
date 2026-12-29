import type { ComponentProps } from "react";

import styles from "./index.module.css";

const VARIANT_CLASS = {
  primary: styles.primary,
  danger: styles.danger,
  success: styles.success,
  outline: styles.outline,
  delete: styles.delete,
};

// `iconOnlyOnMobile` esconde o texto em telas estreitas e deixa só o ícone;
// quem usa deve passar `aria-label` para o botão continuar acessível.
function Button({
  variant = "primary",
  icon,
  iconOnlyOnMobile = false,
  type = "button",
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & {
  variant?: keyof typeof VARIANT_CLASS;
  icon?: string;
  iconOnlyOnMobile?: boolean;
}) {
  return (
    <button
      type={type}
      className={[
        styles.button,
        VARIANT_CLASS[variant] ?? styles.primary,
        iconOnlyOnMobile ? styles.iconOnlyOnMobile : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {icon && <i className={`fas ${icon}`} aria-hidden="true"></i>}
      {iconOnlyOnMobile ? (
        <span className={styles.label}>{children}</span>
      ) : (
        children
      )}
    </button>
  );
}

export default Button;

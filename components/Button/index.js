// components/Button/index.js
import styles from "./index.module.css";

const VARIANT_CLASS = {
  primary: styles.primary,
  danger: styles.danger,
  success: styles.success,
  outline: styles.outline,
  delete: styles.delete,
};

function Button({
  variant = "primary",
  icon,
  type = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={[
        styles.button,
        VARIANT_CLASS[variant] ?? styles.primary,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {icon && <i className={`fas ${icon}`} aria-hidden="true"></i>}
      {children}
    </button>
  );
}

export default Button;

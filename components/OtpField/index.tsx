"use client";

import type { ComponentProps, CSSProperties, ReactNode } from "react";

import FieldError from "@/components/FieldError";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

// Campo de código numérico com um quadrado por dígito. É um único `<input>` por
// cima dos quadrados: digitar, apagar, colar e o preenchimento automático do
// celular funcionam como em qualquer campo. `onChange` recebe só os dígitos.
function OtpField({
  id,
  label,
  value,
  onChange,
  length = 6,
  error = "",
  ...inputProps
}: Omit<ComponentProps<"input">, "value" | "onChange"> & {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (digits: string) => void;
  length?: number;
  error?: string | null;
}) {
  const current = Math.min(value.length, length - 1);

  return (
    <div
      className={styles.field}
      style={{ "--otp-length": length } as CSSProperties}
    >
      <label className={shared.label} htmlFor={id}>
        {label}
      </label>
      <div className={`${styles.wrapper} ${error ? styles.invalid : ""}`}>
        <div className={styles.slots} aria-hidden="true">
          {Array.from({ length }, (_, index) => (
            <span
              key={index}
              className={index === current ? styles.current : undefined}
            />
          ))}
        </div>
        <input
          className={styles.input}
          id={id}
          name={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
          value={value}
          onChange={(event) =>
            onChange(event.target.value.replace(/\D/g, "").slice(0, length))
          }
        />
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export default OtpField;

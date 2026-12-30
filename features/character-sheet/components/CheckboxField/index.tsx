"use client";

import type { ReactNode } from "react";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

type CheckboxFieldProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  // Fica fora do texto apagado da opção bloqueada, para continuar legível.
  description?: ReactNode;
  children: ReactNode;
  "aria-label"?: string;
  "aria-describedby"?: string;
};

// Cartão que liga e desliga uma opção: clicar em qualquer parte dele muda a chave.
function CheckboxField({
  checked,
  onChange,
  disabled = false,
  description,
  children,
  ...switchProps
}: CheckboxFieldProps) {
  return (
    <FieldLabel className="bg-card">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle
            className={disabled && !checked ? "text-muted-foreground" : ""}
          >
            <span>{children}</span>
          </FieldTitle>
          {description && (
            <FieldDescription className="text-xs">
              {description}
            </FieldDescription>
          )}
        </FieldContent>
        <Switch
          checked={checked}
          onCheckedChange={onChange}
          disabled={disabled}
          {...switchProps}
        />
      </Field>
    </FieldLabel>
  );
}

export default CheckboxField;

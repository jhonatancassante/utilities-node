"use client";

import { useId, type ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";

type InlineCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

// Caixa de marcar com o texto ao lado, para usar dentro de um item da lista (o
// CheckboxField é um cartão).
function InlineCheckbox({
  checked,
  onChange,
  children,
  ...checkboxProps
}: InlineCheckboxProps) {
  const id = useId();

  return (
    <Field orientation="horizontal" className="min-h-8 gap-2">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        {...checkboxProps}
      />
      <FieldLabel htmlFor={id} className="font-normal">
        {children}
      </FieldLabel>
    </Field>
  );
}

export default InlineCheckbox;

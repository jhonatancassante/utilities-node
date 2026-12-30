"use client";

import { useId } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

// Interruptor com o texto ao lado.
function SwitchField({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();

  return (
    <Field orientation="horizontal" data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
      <span
        className="w-7 font-mono text-sm text-muted-foreground"
        aria-hidden="true"
      >
        {checked ? "Sim" : "Não"}
      </span>
    </Field>
  );
}

export default SwitchField;

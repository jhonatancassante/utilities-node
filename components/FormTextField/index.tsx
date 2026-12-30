"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { useController } from "react-hook-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FieldRules } from "@/lib/client/form-rules.ts";

type FormTextFieldProps = Omit<ComponentProps<"input">, "name"> & {
  name: string;
  label: string;
  description?: ReactNode;
  // Ver lib/client/form-rules.ts.
  rules?: FieldRules;
  multiline?: boolean;
};

// Campo de texto de um `Form`, com rótulo, dica e mensagem de erro. As demais
// propriedades vão direto para o `<input>` (ou `<textarea>`, com `multiline`). Fora
// de um `Form`, use `TextField`.
function FormTextField({
  name,
  label,
  description,
  rules,
  multiline = false,
  type = "text",
  ...inputProps
}: FormTextFieldProps) {
  // O mesmo `name` pode aparecer em dois formulários da página, como nas abas do perfil.
  const id = useId();
  const { field, fieldState, formState } = useController({ name, rules });
  const Control = (multiline ? Textarea : Input) as typeof Input;

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Control
        id={id}
        type={multiline ? undefined : type}
        aria-invalid={fieldState.invalid}
        aria-describedby={`${id}-error ${id}-description`}
        readOnly={formState.isSubmitting}
        {...inputProps}
        {...field}
      />
      <FieldError id={`${id}-error`} errors={[fieldState.error]} />
      {description && (
        <FieldDescription id={`${id}-description`}>
          {description}
        </FieldDescription>
      )}
    </Field>
  );
}

export default FormTextField;

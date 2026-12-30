import type { ComponentProps } from "react";

import FormField, { type FieldProps } from "@/components/FormField";

// Campo de texto com rótulo e erro. As demais propriedades vão direto para o
// `<input>`; para números, prefira NumberField.
function TextField({
  label,
  error,
  errorId,
  compact,
  type = "text",
  ...inputProps
}: FieldProps & ComponentProps<"input">) {
  return (
    <FormField label={label} error={error} errorId={errorId} compact={compact}>
      <input
        type={type}
        aria-invalid={error === undefined ? undefined : Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
    </FormField>
  );
}

export default TextField;

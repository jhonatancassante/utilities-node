import { useId, type ComponentProps } from "react";

import FormField, { type FieldProps } from "@/components/FormField";
import { Input } from "@/components/ui/input";

// Campo de texto com rótulo e erro. As demais propriedades vão direto para o
// `Input`; para números, prefira NumberField.
function TextField({
  label,
  error,
  errorId,
  type = "text",
  ...inputProps
}: FieldProps & ComponentProps<"input">) {
  const generatedId = useId();
  const id = inputProps.id ?? generatedId;

  return (
    <FormField id={id} label={label} error={error} errorId={errorId}>
      <Input
        type={type}
        aria-invalid={error === undefined ? undefined : Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
        id={id}
      />
    </FormField>
  );
}

export default TextField;

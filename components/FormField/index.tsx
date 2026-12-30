import type { ReactNode } from "react";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";

// O que todo campo com rótulo aceita, além das propriedades do próprio controle.
export type FieldProps = {
  label: ReactNode;
  error?: string | null;
  errorId?: string;
};

// Estrutura comum dos campos: rótulo, controle e mensagem de erro. Use por meio de
// SelectField, TextField e NumberField.
function FormField({
  id,
  label,
  error,
  errorId,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <Field data-invalid={Boolean(error)} className="gap-2">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
}

export default FormField;

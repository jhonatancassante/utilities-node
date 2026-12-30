import { useId, type ComponentProps } from "react";

import FormField, { type FieldProps } from "@/components/FormField";
import { NativeSelect } from "@/components/ui/native-select";

// Lista de seleção com rótulo e erro. As opções entram como filhos e as demais
// propriedades vão direto para o `<select>`.
function SelectField({
  label,
  error,
  errorId,
  ...selectProps
}: FieldProps & Omit<ComponentProps<"select">, "size">) {
  const generatedId = useId();
  const id = selectProps.id ?? generatedId;

  return (
    <FormField id={id} label={label} error={error} errorId={errorId}>
      <NativeSelect
        aria-invalid={error === undefined ? undefined : Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...selectProps}
        id={id}
      />
    </FormField>
  );
}

export default SelectField;

import FormField from "@/components/FormField";

// Lista de seleção com rótulo e erro. As `<option>` entram como filhos e as
// demais propriedades vão direto para o `<select>`.
function SelectField({
  label,
  error,
  errorId,
  compact,
  children,
  ...selectProps
}) {
  return (
    <FormField label={label} error={error} errorId={errorId} compact={compact}>
      <select
        aria-invalid={error === undefined ? undefined : Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...selectProps}
      >
        {children}
      </select>
    </FormField>
  );
}

export default SelectField;

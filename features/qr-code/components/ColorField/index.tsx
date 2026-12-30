import { Field, FieldLabel } from "@/components/ui/field";

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field orientation="horizontal">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        id={id}
        type="color"
        className="h-9 w-14 cursor-pointer rounded-md border border-input bg-popover p-1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export default ColorField;

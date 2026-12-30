"use client";

import { useId } from "react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { Field, FieldLabel } from "@/components/ui/field";

type Option = { value: string; label: string };

type FilterComboboxProps = {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  searchPlaceholder: string;
  emptyMessage: string;
  // Texto do campo enquanto nada foi escolhido.
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

// Lista longa, com pesquisa. Para listas curtas, use o `FilterSelect`.
function FilterCombobox({
  label,
  options,
  value,
  onChange,
  searchPlaceholder,
  emptyMessage,
  placeholder,
  required = false,
  disabled = false,
  className,
}: FilterComboboxProps) {
  const id = useId();
  const selected = options.find((option) => option.value === value) ?? null;

  return (
    <Field className={className} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>
        {label}
        {required ? " *" : ""}
      </FieldLabel>
      <Combobox
        items={options}
        value={selected}
        onValueChange={(option) => option && onChange(option.value)}
        required={required}
        disabled={disabled}
        autoHighlight
      >
        <ComboboxTrigger
          id={id}
          render={
            <Button
              variant="outline"
              className="w-full justify-between border-input font-normal"
            />
          }
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
        </ComboboxTrigger>
        <ComboboxContent aria-label={label}>
          <ComboboxInput showTrigger={false} placeholder={searchPlaceholder} />
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {(option: Option) => (
              <ComboboxItem key={option.value} value={option}>
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}

export default FilterCombobox;

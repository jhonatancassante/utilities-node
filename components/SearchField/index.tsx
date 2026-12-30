"use client";

import { useId, type Ref } from "react";
import { SearchIcon, XIcon } from "lucide-react";

import Hint from "@/components/Hint";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

type SearchFieldProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  ref?: Ref<HTMLInputElement>;
};

// Pesquisa que filtra enquanto se digita. Pode ficar dentro de um `Form`: o Enter não
// o envia.
function SearchField({
  label,
  placeholder,
  value,
  onChange,
  ref,
}: SearchFieldProps) {
  const id = useId();

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          ref={ref}
          id={id}
          type="search"
          className="[&::-webkit-search-cancel-button]:hidden"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
            }
          }}
        />
        {value && (
          <InputGroupAddon align="inline-end">
            <Hint label="Limpar pesquisa">
              <InputGroupButton
                size="icon-xs"
                aria-label="Limpar pesquisa"
                onClick={() => {
                  onChange("");
                  document.getElementById(id)?.focus();
                }}
              >
                <XIcon />
              </InputGroupButton>
            </Hint>
          </InputGroupAddon>
        )}
      </InputGroup>
    </Field>
  );
}

export default SearchField;

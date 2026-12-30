"use client";

import { useId, useState, type ReactNode } from "react";
import { useController } from "react-hook-form";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import Hint from "@/components/Hint";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import type { FieldRules } from "@/lib/client/form-rules.ts";

type PasswordFieldProps = {
  name: string;
  label: string;
  description?: ReactNode;
  rules: FieldRules;
  autoComplete?: "new-password" | "current-password";
  placeholder?: string;
};

// Campo de senha de um `Form`, com o botão de mostrar e ocultar.
function PasswordField({
  name,
  label,
  description,
  rules,
  autoComplete = "new-password",
  placeholder,
}: PasswordFieldProps) {
  // O mesmo `name` pode aparecer em dois formulários da página, como nas abas do perfil.
  const id = useId();
  const { field, fieldState, formState } = useController({ name, rules });
  const [isVisible, setIsVisible] = useState(false);
  const toggleLabel = `${isVisible ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`;

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id={id}
          type={isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={fieldState.invalid}
          aria-describedby={`${id}-error ${id}-description`}
          readOnly={formState.isSubmitting}
          {...field}
        />
        <InputGroupAddon align="inline-end">
          <Hint label={toggleLabel}>
            <InputGroupButton
              size="icon-xs"
              aria-label={toggleLabel}
              onClick={() => setIsVisible(!isVisible)}
            >
              {isVisible ? <EyeOffIcon /> : <EyeIcon />}
            </InputGroupButton>
          </Hint>
        </InputGroupAddon>
      </InputGroup>
      <FieldError id={`${id}-error`} errors={[fieldState.error]} />
      {description && (
        <FieldDescription id={`${id}-description`}>
          {description}
        </FieldDescription>
      )}
    </Field>
  );
}

export default PasswordField;

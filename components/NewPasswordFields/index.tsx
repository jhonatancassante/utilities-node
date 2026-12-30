"use client";

import { useFormContext } from "react-hook-form";

import PasswordField from "@/components/PasswordField";
import { passwordRules } from "@/lib/client/form-rules.ts";
import {
  PASSWORD_REQUIREMENTS_HINT,
  validatePasswordConfirmation,
} from "@/lib/shared/user-validation.ts";

// Senha nova e confirmação, nos campos `password` e `passwordConfirmation` do `Form`.
// `label` muda o nome deles.
function NewPasswordFields({
  label = "Nova senha",
  placeholder,
}: {
  label?: string;
  placeholder?: string;
}) {
  const { getValues, getFieldState, formState } = useFormContext();
  const wasConfirmed = getFieldState(
    "passwordConfirmation",
    formState,
  ).isTouched;

  return (
    <>
      <PasswordField
        name="password"
        label={label}
        description={PASSWORD_REQUIREMENTS_HINT}
        placeholder={placeholder}
        rules={{
          ...passwordRules,
          deps: wasConfirmed ? ["passwordConfirmation"] : undefined,
        }}
      />
      <PasswordField
        name="passwordConfirmation"
        label={`Confirmar ${label.toLowerCase()}`}
        rules={{
          validate: (value: string) =>
            validatePasswordConfirmation(getValues("password"), value)
              ?.message ?? true,
        }}
      />
    </>
  );
}

export default NewPasswordFields;

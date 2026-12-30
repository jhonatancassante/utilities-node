// lib/client/form-rules.ts
// Regras dos campos de um `Form`, na forma que o React Hook Form espera. As contas são
// as de lib/shared/user-validation.ts, as mesmas da API.
import type { RegisterOptions } from "react-hook-form";

import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/shared/user-validation.ts";

export type FieldRules = Pick<
  RegisterOptions,
  "validate" | "deps" | "onChange"
>;

const NAME_MAX_LENGTH = 150;

export function required(message: string) {
  return {
    validate: (value: string) => value.trim() !== "" || message,
  };
}

export const nameRules = {
  validate: (value: string) =>
    (value.trim() !== "" && value.trim().length <= NAME_MAX_LENGTH) ||
    `Informe um nome com até ${NAME_MAX_LENGTH} caracteres.`,
};

export const usernameRules = {
  validate: (value: string) => validateUsername(value.trim())?.message ?? true,
};

export const emailRules = {
  validate: (value: string) => validateEmail(value.trim())?.message ?? true,
};

export const passwordRules = {
  validate: (value: string) => validatePassword(value)?.message ?? true,
};

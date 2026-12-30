"use client";

import { useForm } from "react-hook-form";
import { KeyRound } from "lucide-react";

import Form, { SubmitButton } from "@/components/Form";
import NewPasswordFields from "@/components/NewPasswordFields";
import PasswordField from "@/components/PasswordField";
import { required } from "@/lib/client/form-rules.ts";

export type PasswordChange = { password: string; current_password?: string };

const INITIAL_FORM = {
  currentPassword: "",
  password: "",
  passwordConfirmation: "",
};

// Troca da senha de uma conta. Quem troca a própria informa a atual.
function PasswordForm({
  isOwnAccount,
  onSubmit,
}: {
  isOwnAccount: boolean;
  onSubmit: (change: PasswordChange) => Promise<void>;
}) {
  const form = useForm({ defaultValues: INITIAL_FORM, mode: "onTouched" });

  async function handleSubmit({
    password,
    currentPassword,
  }: typeof INITIAL_FORM) {
    await onSubmit({
      password,
      ...(isOwnAccount ? { current_password: currentPassword } : {}),
    });
    form.reset();
  }

  return (
    <Form form={form} onSubmit={handleSubmit}>
      {isOwnAccount && <CurrentPasswordField />}
      <NewPasswordFields />
      <SubmitButton icon={KeyRound} pendingLabel="Salvando...">
        Alterar senha
      </SubmitButton>
    </Form>
  );
}

// A senha de agora, no campo `currentPassword` do `Form`.
export function CurrentPasswordField() {
  return (
    <PasswordField
      name="currentPassword"
      label="Senha atual"
      autoComplete="current-password"
      rules={required("Informe sua senha atual.")}
      description="Necessária para alterar o seu e-mail ou a sua senha."
    />
  );
}

export default PasswordForm;

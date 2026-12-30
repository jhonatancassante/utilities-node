"use client";

import { useForm, useWatch } from "react-hook-form";
import { Save } from "lucide-react";

import Form, { SubmitButton } from "@/components/Form";
import { CurrentPasswordField } from "@/components/PasswordForm";
import FormTextField from "@/components/FormTextField";
import { getAccountChanges } from "@/lib/client/account.ts";
import type { CurrentUser } from "@/lib/client/api.ts";
import {
  emailRules,
  nameRules,
  usernameRules,
} from "@/lib/client/form-rules.ts";
import PositionField from "./PositionField.tsx";

export type AccountChanges = ReturnType<typeof getAccountChanges> & {
  position?: string;
  current_password?: string;
};

type AccountValues = Pick<CurrentUser, "username" | "email"> & {
  name: string;
  position: string;
  currentPassword: string;
};

type AccountFormProps = {
  user: CurrentUser;
  // Quem muda o próprio e-mail informa a senha atual e confirma o endereço novo.
  isOwnAccount: boolean;
  canEditEmail?: boolean;
  canEditPosition?: boolean;
  onSubmit: (changes: AccountChanges) => Promise<void>;
};

// Nome, nome de usuário e e-mail de uma conta. `onSubmit` recebe só o que mudou, no
// formato que a API espera.
function AccountForm({
  user,
  isOwnAccount,
  canEditEmail = true,
  canEditPosition = false,
  onSubmit,
}: AccountFormProps) {
  const form = useForm<AccountValues>({
    // Depois de salvar, os campos passam a mostrar o que a API guardou.
    values: {
      name: user.name ?? "",
      username: user.username,
      email: user.email,
      position: user.position ?? "",
      currentPassword: "",
    },
    mode: "onTouched",
  });
  const isChangingEmail =
    useWatch({ control: form.control, name: "email" }).trim() !== user.email;

  async function handleSubmit({
    currentPassword,
    position,
    ...values
  }: AccountValues) {
    const changes: AccountChanges = getAccountChanges(values, user);

    if (position !== (user.position ?? "")) {
      changes.position = position;
    }

    if (Object.keys(changes).length > 0) {
      await onSubmit({
        ...changes,
        ...(isOwnAccount && changes.email
          ? { current_password: currentPassword }
          : {}),
      });
    }
    form.reset();
  }

  return (
    <Form form={form} onSubmit={handleSubmit}>
      <FormTextField
        name="name"
        label="Nome"
        rules={nameRules}
        autoComplete={isOwnAccount ? "name" : "off"}
        maxLength={150}
      />
      <FormTextField
        name="username"
        label="Nome de usuário"
        rules={usernameRules}
        autoComplete={isOwnAccount ? "username" : "off"}
        autoCapitalize="none"
        spellCheck={false}
        description="De 3 a 30 caracteres. Letras sem acento, números, hífen e sublinhado."
      />
      {canEditPosition && <PositionField />}
      {canEditEmail && (
        <FormTextField
          name="email"
          label="E-mail"
          // O endereço que já está na conta não é conferido de novo.
          rules={isChangingEmail ? emailRules : undefined}
          type="email"
          autoComplete={isOwnAccount ? "email" : "off"}
          autoCapitalize="none"
          spellCheck={false}
          description={
            isOwnAccount
              ? "Ao trocar, enviaremos um link de confirmação para o novo endereço."
              : undefined
          }
        />
      )}
      {isOwnAccount && isChangingEmail && <CurrentPasswordField />}
      <SubmitButton icon={Save} pendingLabel="Salvando..." onlyChanges>
        Salvar alterações
      </SubmitButton>
    </Form>
  );
}

export default AccountForm;

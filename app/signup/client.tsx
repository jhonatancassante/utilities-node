"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Mail, UserPlus } from "lucide-react";

import AuthCard, {
  AuthActions,
  AuthFooter,
  AuthHint,
  AuthLink,
  AuthMessage,
} from "@/components/AuthCard";
import Form, { SubmitButton } from "@/components/Form";
import NewPasswordFields from "@/components/NewPasswordFields";
import ProfilePhotoField from "@/components/ProfilePhotoField";
import FormTextField from "@/components/FormTextField";
import site from "@/configs/site.ts";
import { getSignupStepper } from "@/lib/client/account-steps.ts";
import requestAPI from "@/lib/client/api.ts";
import {
  emailRules,
  nameRules,
  usernameRules,
} from "@/lib/client/form-rules.ts";

const INITIAL_FORM = {
  name: "",
  username: "",
  email: "",
  password: "",
  passwordConfirmation: "",
};

function RegistrationPage() {
  const form = useForm({ defaultValues: INITIAL_FORM, mode: "onTouched" });
  const [profilePhoto, setProfilePhoto] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");

  async function handleSubmit(values: typeof INITIAL_FORM) {
    const email = values.email.trim();

    await requestAPI("/api/v1/users", {
      method: "POST",
      body: JSON.stringify({
        name: values.name.trim(),
        username: values.username.trim(),
        email,
        password: values.password,
        ...(profilePhoto ? { profile_photo: profilePhoto } : {}),
      }),
    });

    setRegisteredEmail(email);
  }

  if (registeredEmail) {
    return (
      <AuthCard
        stepper={getSignupStepper(1)}
        icon={Mail}
        iconClassName="bg-success/10 text-success"
        tag="CADASTRO RECEBIDO"
        title="Quase lá!"
      >
        <AuthMessage>
          <p>
            Sua conta foi criada. Enviamos um e-mail para{" "}
            <strong>{registeredEmail}</strong> com as instruções para ativá-la.
          </p>
          <AuthHint>
            O link de ativação é válido por 15 minutos. Confira também sua caixa
            de spam ou lixo eletrônico.
          </AuthHint>
        </AuthMessage>
        <AuthActions>
          <AuthLink href="/">Voltar para o início</AuthLink>
        </AuthActions>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      stepper={getSignupStepper(0)}
      icon={UserPlus}
      tag="NOVA CONTA"
      title="Criar conta"
      intro={`Preencha os dados abaixo para criar sua conta no ${site.name}.`}
    >
      <Form form={form} onSubmit={handleSubmit}>
        <ProfilePhotoField value={profilePhoto} onChange={setProfilePhoto} />
        <FormTextField
          name="name"
          label="Nome"
          rules={nameRules}
          autoComplete="name"
          placeholder="Seu nome completo"
          maxLength={150}
          description="Informe seu nome, com até 150 caracteres."
        />
        <FormTextField
          name="username"
          label="Nome de usuário"
          rules={usernameRules}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Como deseja ser identificado?"
          description="De 3 a 30 caracteres. Letras, números, hífen (-) e sublinhado (_)."
        />
        <FormTextField
          name="email"
          label="E-mail"
          rules={emailRules}
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="voce@exemplo.com"
          description="Endereço de e-mail válido, com até 254 caracteres."
        />
        <NewPasswordFields
          label="Senha"
          placeholder="Crie uma senha com pelo menos 16 caracteres"
        />
        <SubmitButton icon={UserPlus} pendingLabel="Criando conta...">
          Criar conta
        </SubmitButton>
      </Form>
      <AuthFooter>
        Já possui uma conta? <Link href="/login">Entrar</Link>
      </AuthFooter>
    </AuthCard>
  );
}

export default RegistrationPage;

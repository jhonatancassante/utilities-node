"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { ArrowLeft, KeyRound, LogIn, Mail, Send } from "lucide-react";

import AuthCard, {
  AuthActions,
  AuthHint,
  AuthLink,
  AuthMessage,
} from "@/components/AuthCard";
import Form, { SubmitButton } from "@/components/Form";
import FormTextField from "@/components/FormTextField";
import useUser from "@/hooks/use-user.ts";
import { getRecoverStepper } from "@/lib/client/account-steps.ts";
import { emailRules } from "@/lib/client/form-rules.ts";
import { requestPasswordReset } from "@/lib/client/password-reset.ts";

const INITIAL_FORM = { email: "" };

function PasswordRecoveryRequestPage() {
  const router = useRouter();
  const { user: currentUser, isLoading: isLoadingUser } = useUser();
  const form = useForm({ defaultValues: INITIAL_FORM, mode: "onTouched" });
  const [sentEmail, setSentEmail] = useState("");

  useEffect(() => {
    if (!isLoadingUser && currentUser) {
      router.replace("/profile");
    }
  }, [currentUser, isLoadingUser, router]);

  async function handleSubmit(values: typeof INITIAL_FORM) {
    const email = values.email.trim();

    await requestPasswordReset(email);
    setSentEmail(email);
  }

  if (sentEmail) {
    return (
      <AuthCard
        stepper={getRecoverStepper(1)}
        icon={Mail}
        iconClassName="bg-success/10 text-success"
        tag="VERIFIQUE SEU E-MAIL"
        title="Pedido enviado"
      >
        <AuthMessage>
          <p>
            Se <strong>{sentEmail}</strong> estiver cadastrado, você receberá em
            instantes um e-mail com o link para criar uma nova senha.
          </p>
          <AuthHint>
            O link vale por 30 minutos. Confira também a caixa de spam.
          </AuthHint>
        </AuthMessage>
        <AuthActions>
          <AuthLink href="/login">
            <LogIn />
            Voltar para o login
          </AuthLink>
        </AuthActions>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      stepper={getRecoverStepper(0)}
      icon={KeyRound}
      tag="RECUPERAÇÃO DE SENHA"
      title="Esqueci minha senha"
      intro="Informe o e-mail da sua conta e enviaremos um link para escolher uma nova senha."
    >
      <Form form={form} onSubmit={handleSubmit}>
        <FormTextField
          name="email"
          label="E-mail"
          rules={emailRules}
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="voce@exemplo.com"
        />
        <SubmitButton icon={Send} pendingLabel="Enviando...">
          Enviar link
        </SubmitButton>
      </Form>
      <AuthActions>
        <AuthLink href="/login">
          <ArrowLeft />
          Voltar para o login
        </AuthLink>
      </AuthActions>
    </AuthCard>
  );
}

export default PasswordRecoveryRequestPage;

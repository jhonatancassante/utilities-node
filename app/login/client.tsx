"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { Check, LogIn, Mail } from "lucide-react";

import AuthCard, { AuthActions, AuthFooter } from "@/components/AuthCard";
import Form, { SubmitButton } from "@/components/Form";
import PasswordField from "@/components/PasswordField";
import FormTextField from "@/components/FormTextField";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import site from "@/configs/site.ts";
import { LOGIN_CODE_LENGTH } from "@/configs/login-code.ts";
import useUser from "@/hooks/use-user.ts";
import type { APIError } from "@/lib/client/api.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";
import { required } from "@/lib/client/form-rules.ts";
import session from "@/lib/client/session.ts";

const INITIAL_FORM = { email: "", password: "" };

const CODE_RULES = {
  validate: (value: string) =>
    value.length === LOGIN_CODE_LENGTH ||
    `Informe os ${LOGIN_CODE_LENGTH} dígitos do código.`,
};

function LoginPage() {
  const router = useRouter();
  const { user: currentUser, isLoading, setUser } = useUser();
  const form = useForm({ defaultValues: INITIAL_FORM });
  const [loginCodeId, setLoginCodeId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && currentUser) {
      router.replace("/profile");
    }
  }, [currentUser, isLoading, router]);

  async function requestCode({ email, password }: typeof INITIAL_FORM) {
    const result = await session.login(email.trim(), password);
    setLoginCodeId(result.login_code_id);
  }

  async function enter() {
    const authenticatedUser = await session.getCurrentUser();

    if (!authenticatedUser) {
      throw new Error(
        "Sua sessão foi criada, mas não foi possível carregar os dados da sua conta. Tente entrar novamente.",
      );
    }

    await setUser(authenticatedUser);
    router.replace("/profile");
  }

  if (loginCodeId) {
    return (
      <LoginCodeStep
        // Código novo: o que já foi digitado sai.
        key={loginCodeId}
        loginCodeId={loginCodeId}
        email={form.getValues("email").trim()}
        onResend={() => requestCode(form.getValues())}
        onBack={() => setLoginCodeId(null)}
        onConfirmed={enter}
      />
    );
  }

  return (
    <AuthCard
      icon={LogIn}
      tag="BEM-VINDO DE VOLTA"
      title="Entrar"
      intro={`Informe os dados da sua conta para acessar o ${site.name}.`}
    >
      <Form form={form} onSubmit={requestCode}>
        <FormTextField
          name="email"
          label="E-mail"
          rules={required("Informe seu e-mail.")}
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="voce@exemplo.com"
        />
        <PasswordField
          name="password"
          label="Senha"
          rules={required("Informe sua senha.")}
          autoComplete="current-password"
          placeholder="Digite sua senha"
        />
        <Link
          href="/login/recover"
          className="-my-3 self-end py-3 text-sm font-semibold text-primary hover:underline"
        >
          Esqueci minha senha
        </Link>
        <SubmitButton icon={LogIn} pendingLabel="Entrando...">
          Entrar
        </SubmitButton>
      </Form>
      <AuthFooter>
        Ainda não possui uma conta? <Link href="/signup">Criar conta</Link>
      </AuthFooter>
    </AuthCard>
  );
}

function LoginCodeStep({
  loginCodeId,
  email,
  onResend,
  onBack,
  onConfirmed,
}: {
  loginCodeId: string;
  email: string;
  onResend: () => Promise<void>;
  onBack: () => void;
  onConfirmed: () => Promise<void>;
}) {
  const form = useForm({ defaultValues: { code: "" } });
  const [isResending, setIsResending] = useState(false);
  const isBusy = isResending || form.formState.isSubmitting;

  async function handleSubmit({ code }: { code: string }) {
    try {
      await session.confirmLogin(loginCodeId, code);
    } catch (error) {
      // Código recusado sai do campo; sem resposta da API, ele ainda pode valer.
      if ((error as APIError).statusCode) {
        form.setValue("code", "");
        // Antes de o diálogo abrir, para o foco voltar aqui (`setFocus` só foca depois).
        document.getElementById("code")?.focus();
      }
      throw error;
    }
    await onConfirmed();
  }

  async function handleResend() {
    setIsResending(true);

    try {
      await onResend();
      showSuccess("Enviamos outro código. O anterior não vale mais.");
    } catch (error) {
      showError(error);
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthCard
      icon={Mail}
      tag="VERIFIQUE SEU E-MAIL"
      title="Confirme o acesso"
      intro={
        <>
          Enviamos um código de {LOGIN_CODE_LENGTH} dígitos para{" "}
          <strong>{email}</strong>. Ele vale por 10 minutos. Confira também a
          caixa de spam.
        </>
      }
    >
      <Form form={form} onSubmit={handleSubmit}>
        <Controller
          name="code"
          control={form.control}
          rules={CODE_RULES}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="code">Código de acesso</FieldLabel>
              <InputOTP
                id="code"
                maxLength={LOGIN_CODE_LENGTH}
                pattern="^\d+$"
                pasteTransformer={(text) => text.replace(/\D/g, "")}
                autoFocus
                aria-invalid={fieldState.invalid}
                aria-describedby="code-error"
                readOnly={isBusy}
                {...field}
              >
                <InputOTPGroup className="w-full">
                  {Array.from({ length: LOGIN_CODE_LENGTH }, (_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      className="h-12 flex-1 text-xl"
                      aria-invalid={fieldState.invalid}
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
              <FieldError id="code-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
        <SubmitButton
          icon={Check}
          pendingLabel="Confirmando..."
          disabled={isResending}
        >
          Confirmar
        </SubmitButton>
      </Form>
      <AuthActions>
        <Button
          variant="outline"
          onClick={handleResend}
          disabled={isBusy}
          focusableWhenDisabled
        >
          Enviar outro código
        </Button>
        <Button variant="ghost" onClick={onBack} disabled={isBusy}>
          Voltar
        </Button>
      </AuthActions>
    </AuthCard>
  );
}

export default LoginPage;

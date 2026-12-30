"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  CircleAlert,
  CircleCheck,
  KeyRound,
  LoaderCircle,
  Lock,
  LogIn,
  Save,
} from "lucide-react";

import AuthCard, {
  AuthActions,
  AuthHint,
  AuthLink,
  AuthMessage,
} from "@/components/AuthCard";
import Form, { SubmitButton } from "@/components/Form";
import NewPasswordFields from "@/components/NewPasswordFields";
import useUser from "@/hooks/use-user.ts";
import { getRecoverStepper } from "@/lib/client/account-steps.ts";
import type { APIError } from "@/lib/client/api.ts";
import type { ErrorMessage } from "@/lib/client/feedback.ts";
import {
  checkPasswordResetToken,
  resetPassword,
} from "@/lib/client/password-reset.ts";

const INITIAL_FORM = { password: "", passwordConfirmation: "" };

const INVALID_LINK: ErrorMessage = {
  message: "Este link de recuperação é inválido, já foi utilizado ou expirou.",
  action: "Solicite um novo link de recuperação de senha.",
};

function PasswordResetPage() {
  const router = useRouter();
  const { user: currentUser, isLoading: isLoadingUser } = useUser();
  const { token_id: tokenId } = useParams<{ token_id: string }>();
  const [status, setStatus] = useState<
    "checking" | "ready" | "invalid" | "done"
  >("checking");
  const [invalidReason, setInvalidReason] = useState(INVALID_LINK);
  const form = useForm({ defaultValues: INITIAL_FORM, mode: "onTouched" });

  useEffect(() => {
    if (!isLoadingUser && currentUser) {
      router.replace("/profile");
    }
  }, [currentUser, isLoadingUser, router]);

  useEffect(() => {
    let isActive = true;

    checkPasswordResetToken(tokenId)
      .then(() => isActive && setStatus("ready"))
      .catch((error: APIError) => {
        if (!isActive) {
          return;
        }
        setInvalidReason(
          error.statusCode === 404
            ? INVALID_LINK
            : { message: error.message, action: error.action },
        );
        setStatus("invalid");
      });

    return () => {
      isActive = false;
    };
  }, [tokenId]);

  async function handleSubmit({ password }: typeof INITIAL_FORM) {
    try {
      await resetPassword(tokenId, password);
    } catch (error) {
      if ((error as APIError).statusCode !== 404) {
        throw error;
      }
      setInvalidReason(INVALID_LINK);
      setStatus("invalid");
      return;
    }
    setStatus("done");
  }

  if (status === "checking") {
    return (
      <AuthCard
        icon={LoaderCircle}
        iconClassName="text-primary [&_svg]:animate-spin"
        tag="RECUPERAÇÃO DE SENHA"
        title="Verificando o link..."
        intro="Só um instante enquanto confirmamos o seu link."
      />
    );
  }

  if (status === "invalid") {
    return (
      <AuthCard
        icon={CircleAlert}
        iconClassName="bg-destructive/10 text-destructive"
        tag="RECUPERAÇÃO DE SENHA"
        title="Link indisponível"
      >
        <AuthMessage>
          <p className="font-semibold text-destructive">
            {invalidReason.message}
          </p>
          {invalidReason.action && <AuthHint>{invalidReason.action}</AuthHint>}
        </AuthMessage>
        <AuthActions>
          <AuthLink href="/login/recover">
            <KeyRound />
            Solicitar novo link
          </AuthLink>
        </AuthActions>
      </AuthCard>
    );
  }

  if (status === "done") {
    return (
      <AuthCard
        stepper={getRecoverStepper(3)}
        icon={CircleCheck}
        iconClassName="bg-success/10 text-success"
        tag="SENHA ALTERADA"
        title="Tudo pronto!"
      >
        <AuthMessage>
          <p>Sua senha foi redefinida com sucesso.</p>
          <AuthHint>
            Por segurança, você foi desconectado dos outros dispositivos. Entre
            com a nova senha.
          </AuthHint>
        </AuthMessage>
        <AuthActions>
          <AuthLink href="/login">
            <LogIn />
            Entrar na conta
          </AuthLink>
        </AuthActions>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      stepper={getRecoverStepper(2)}
      icon={Lock}
      tag="RECUPERAÇÃO DE SENHA"
      title="Nova senha"
      intro="Escolha uma nova senha para a sua conta."
    >
      <Form form={form} onSubmit={handleSubmit}>
        <NewPasswordFields />
        <SubmitButton icon={Save} pendingLabel="Salvando...">
          Redefinir senha
        </SubmitButton>
      </Form>
    </AuthCard>
  );
}

export default PasswordResetPage;

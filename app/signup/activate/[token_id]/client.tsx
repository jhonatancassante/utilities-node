"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  CircleAlert,
  CircleCheck,
  House,
  LoaderCircle,
  LogIn,
} from "lucide-react";

import AuthCard, {
  AuthActions,
  AuthHint,
  AuthLink,
  AuthMessage,
} from "@/components/AuthCard";
import site from "@/configs/site.ts";
import { getSignupStepper } from "@/lib/client/account-steps.ts";
import activateAccount from "@/lib/client/activation.ts";
import type { APIError } from "@/lib/client/api.ts";

type ActivationResult =
  | { status: "loading" | "success" | "already-active" }
  | { status: "error"; message: string; action?: string };

function AccountActivationPage() {
  const { token_id: tokenId } = useParams<{ token_id: string }>();
  const activationRequest = useRef<{
    tokenId: string;
    promise: Promise<unknown>;
  } | null>(null);
  const [result, setResult] = useState<ActivationResult>({
    status: "loading",
  });

  useEffect(() => {
    if (activationRequest.current?.tokenId !== tokenId) {
      activationRequest.current = {
        tokenId,
        promise: activateAccount(tokenId),
      };
    }

    let isActive = true;

    activationRequest.current.promise
      .then(() => {
        if (isActive) {
          setResult({ status: "success" });
        }
      })
      .catch((error: APIError) => {
        if (!isActive) {
          return;
        }

        if (
          error.statusCode === 403 &&
          error.message === "Você não pode mais utilizar tokens de ativação."
        ) {
          setResult({ status: "already-active" });
          return;
        }

        // Só quem não entrou em nenhuma conta pode ativar uma.
        if (error.statusCode === 403) {
          setResult({
            status: "error",
            message: "Você já está conectado a uma conta.",
            action:
              "Para ativar outra, saia desta conta e abra o link de novo.",
          });
          return;
        }

        setResult({
          status: "error",
          message:
            error.statusCode === 404
              ? "Este link de ativação é inválido, já foi utilizado ou expirou."
              : error.message,
          action:
            error.statusCode === 404
              ? "Se você já ativou sua conta, não precisa fazer nada. Caso contrário, será necessário realizar um novo cadastro."
              : error.action,
        });
      });

    return () => {
      isActive = false;
    };
  }, [tokenId]);

  if (result.status === "loading") {
    return (
      <AuthCard
        stepper={getSignupStepper(1)}
        icon={LoaderCircle}
        iconClassName="text-primary [&_svg]:animate-spin"
        tag="ATIVAÇÃO DE CONTA"
        title="Ativando sua conta..."
      >
        <AuthMessage>
          <p>
            Estamos confirmando seu endereço de e-mail e ativando sua conta.
            Isso deve levar apenas alguns instantes.
          </p>
        </AuthMessage>
      </AuthCard>
    );
  }

  const homeLink = (
    <AuthLink href="/">
      <House />
      Voltar para o início
    </AuthLink>
  );

  if (result.status === "error") {
    return (
      <AuthCard
        icon={CircleAlert}
        iconClassName="bg-destructive/10 text-destructive"
        tag="NÃO FOI POSSÍVEL ATIVAR"
        title="Ops! Algo deu errado."
      >
        <AuthMessage>
          <p className="font-semibold text-destructive">{result.message}</p>
          {result.action && <AuthHint>{result.action}</AuthHint>}
        </AuthMessage>
        <AuthActions>{homeLink}</AuthActions>
      </AuthCard>
    );
  }

  const isNew = result.status === "success";

  return (
    <AuthCard
      stepper={getSignupStepper(3)}
      icon={CircleCheck}
      iconClassName="bg-success/10 text-success"
      tag={isNew ? "ATIVAÇÃO CONCLUÍDA" : "CONTA JÁ ATIVADA"}
      title={isNew ? "Tudo pronto!" : "Sua conta já está ativa"}
    >
      <AuthMessage>
        <p>
          {isNew
            ? `Seu endereço de e-mail foi confirmado e sua conta no ${site.name} foi ativada com sucesso.`
            : "Esta conta já foi ativada anteriormente. Você não precisa utilizar este link novamente."}
        </p>
        <AuthHint>
          {isNew
            ? `Sua conta está pronta para uso. Você já pode entrar no ${site.name}.`
            : `Você já pode entrar no ${site.name} e continuar de onde parou.`}
        </AuthHint>
      </AuthMessage>
      <AuthActions>
        <AuthLink href="/login">
          <LogIn />
          Entrar na conta
        </AuthLink>
        {homeLink}
      </AuthActions>
    </AuthCard>
  );
}

export default AccountActivationPage;

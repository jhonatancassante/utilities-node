"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import Layout from "@/components/Layout";
import site from "@/configs/site.ts";
import activateAccount from "@/lib/client/activation.ts";
import type { APIError } from "@/lib/client/api.ts";
import shared from "@/styles/shared.module.css";
import styles from "@/styles/auth.module.css";

type ActivationResult =
  | { status: "loading" | "success" | "already-active" }
  | { status: "error"; message: string; action?: string };

function AccountActivationPage() {
  const { token_id: tokenId } = useParams<{ token_id: string }>();
  const activationRequest = useRef<{
    tokenId: string;
    promise: Promise<unknown>;
  } | null>(null);
  const [result, setResult] = useState<ActivationResult>({ status: "loading" });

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

  const isSuccessful =
    result.status === "success" || result.status === "already-active";

  let iconClass = styles.loadingIcon;

  if (isSuccessful) {
    iconClass = styles.successIcon;
  }

  if (result.status === "error") {
    iconClass = styles.errorIcon;
  }

  return (
    <Layout>
      <main id="content" tabIndex={-1} className={shared.container}>
        <section className={`${shared.card} ${styles.card}`}>
          <div className={`${shared.icon} ${iconClass}`} aria-hidden="true">
            {result.status === "loading" && (
              <i className="fas fa-circle-notch fa-spin"></i>
            )}
            {isSuccessful && <i className="fas fa-check-circle"></i>}
            {result.status === "error" && (
              <i className="fas fa-exclamation-circle"></i>
            )}
          </div>

          <span className={shared.badge}>
            {result.status === "loading" && "ATIVAÇÃO DE CONTA"}
            {result.status === "success" && "ATIVAÇÃO CONCLUÍDA"}
            {result.status === "already-active" && "CONTA JÁ ATIVADA"}
            {result.status === "error" && "NÃO FOI POSSÍVEL ATIVAR"}
          </span>

          <h1>
            {result.status === "loading" && "Ativando sua conta..."}
            {result.status === "success" && "Tudo pronto!"}
            {result.status === "already-active" && "Sua conta já está ativa"}
            {result.status === "error" && "Ops! Algo deu errado."}
          </h1>

          <div className={styles.message} aria-live="polite">
            {result.status === "loading" && (
              <p>
                Estamos confirmando seu endereço de e-mail e ativando sua conta.
                Isso deve levar apenas alguns instantes.
              </p>
            )}

            {result.status === "success" && (
              <>
                <p>
                  Seu endereço de e-mail foi confirmado e sua conta no{" "}
                  {site.name} foi ativada com sucesso.
                </p>
                <p className={styles.hint}>
                  Sua conta está pronta para uso. Você já pode entrar no{" "}
                  {site.name}.
                </p>
              </>
            )}

            {result.status === "already-active" && (
              <>
                <p>
                  Esta conta já foi ativada anteriormente. Você não precisa
                  utilizar este link novamente.
                </p>
                <p className={styles.hint}>
                  Você já pode entrar no {site.name} e continuar de onde parou.
                </p>
              </>
            )}

            {result.status === "error" && (
              <>
                <p className={styles.errorMessage}>{result.message}</p>
                {result.action && (
                  <p className={styles.hint}>{result.action}</p>
                )}
              </>
            )}
          </div>

          {(result.status === "success" ||
            result.status === "already-active") && (
            <Link href="/login" className={styles.backLink}>
              <i className="fas fa-sign-in-alt" aria-hidden="true"></i>
              Entrar na conta
            </Link>
          )}

          {result.status !== "loading" && (
            <Link href="/" className={styles.backLink}>
              <i className="fas fa-home" aria-hidden="true"></i>
              Voltar para o início
            </Link>
          )}
        </section>
      </main>
    </Layout>
  );
}

export default AccountActivationPage;

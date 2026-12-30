"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CircleAlert, CircleCheck, LoaderCircle, User } from "lucide-react";

import Layout from "@/components/Layout";
import requestAPI, { type APIError } from "@/lib/client/api.ts";
import shared from "@/styles/shared.module.css";
import styles from "@/styles/auth.module.css";

const CONTENT = {
  loading: {
    title: "Confirmando seu e-mail...",
    icon: LoaderCircle,
    iconClass: styles.loadingIcon,
  },
  success: {
    title: "E-mail confirmado!",
    icon: CircleCheck,
    iconClass: styles.successIcon,
  },
  error: {
    title: "Link indisponível",
    icon: CircleAlert,
    iconClass: styles.errorIcon,
  },
};

function EmailConfirmationPage() {
  const { token_id: tokenId } = useParams<{ token_id: string }>();
  // O link só vale uma vez: o efeito duplicado do Strict Mode não pode repetir
  // o pedido.
  const requestedToken = useRef<string | null>(null);
  const [status, setStatus] = useState<keyof typeof CONTENT>("loading");
  const [error, setError] = useState<APIError | null>(null);

  useEffect(() => {
    if (requestedToken.current === tokenId) {
      return;
    }
    requestedToken.current = tokenId;

    requestAPI(`/api/v1/email-changes/${encodeURIComponent(tokenId)}`, {
      method: "PATCH",
    })
      .then(() => setStatus("success"))
      .catch((requestError: APIError) => {
        setError(requestError);
        setStatus("error");
      });
  }, [tokenId]);

  const { title, icon: Icon, iconClass } = CONTENT[status];

  return (
    <Layout>
      <main id="content" tabIndex={-1} className={shared.container}>
        <section className={`${shared.card} ${styles.card}`}>
          <div className={`${shared.icon} ${iconClass}`} aria-hidden="true">
            <Icon
              className={status === "loading" ? "animate-spin" : undefined}
            />
          </div>
          <span className={shared.badge}>ALTERAÇÃO DE E-MAIL</span>
          <h1>{title}</h1>
          <div className={styles.message} aria-live="polite">
            {status === "success" && (
              <p>Use o novo endereço na próxima vez que entrar.</p>
            )}
            {status === "error" && (
              <>
                <p className={styles.errorMessage}>{error!.message}</p>
                {error!.action && (
                  <p className={styles.hint}>{error!.action}</p>
                )}
              </>
            )}
          </div>
          {status !== "loading" && (
            <Link href="/profile" className={styles.backLink}>
              <User />
              Ir para o perfil
            </Link>
          )}
        </section>
      </main>
    </Layout>
  );
}

export default EmailConfirmationPage;

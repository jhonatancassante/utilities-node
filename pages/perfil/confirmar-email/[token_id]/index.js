import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import requestAPI from "@/lib/client/api.js";
import shared from "@/styles/shared.module.css";
import styles from "@/styles/auth.module.css";

const CONTENT = {
  loading: {
    title: "Confirmando seu e-mail...",
    icon: "fa-circle-notch fa-spin",
    iconClass: styles.loadingIcon,
  },
  success: {
    title: "E-mail confirmado!",
    icon: "fa-check-circle",
    iconClass: styles.successIcon,
  },
  error: {
    title: "Link indisponível",
    icon: "fa-exclamation-circle",
    iconClass: styles.errorIcon,
  },
};

function EmailConfirmationPage() {
  const router = useRouter();
  const tokenId = router.query.token_id;
  // O link só vale uma vez: o efeito duplicado do Strict Mode não pode repetir
  // o pedido.
  const requestedToken = useRef(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  useEffect(() => {
    if (typeof tokenId !== "string" || requestedToken.current === tokenId) {
      return;
    }
    requestedToken.current = tokenId;

    requestAPI(`/api/v1/email-changes/${encodeURIComponent(tokenId)}`, {
      method: "PATCH",
    })
      .then(() => setStatus("success"))
      .catch((requestError) => {
        setError(requestError);
        setStatus("error");
      });
  }, [tokenId]);

  const { title, icon, iconClass } = CONTENT[status];

  return (
    <>
      <AppHead
        title="Confirmar e-mail"
        description="Confirme o novo e-mail da sua conta do Utilities."
      />
      <Layout>
        <main id="conteudo" tabIndex={-1} className={shared.container}>
          <section className={`${shared.card} ${styles.card}`}>
            <div className={`${shared.icon} ${iconClass}`} aria-hidden="true">
              <i className={`fas ${icon}`}></i>
            </div>
            <span className={shared.badge}>ALTERAÇÃO DE E-MAIL</span>
            <h1>{title}</h1>
            <div className={styles.message} aria-live="polite">
              {status === "success" && (
                <p>Use o novo endereço na próxima vez que entrar.</p>
              )}
              {status === "error" && (
                <>
                  <p className={styles.errorMessage}>{error.message}</p>
                  {error.action && (
                    <p className={styles.hint}>{error.action}</p>
                  )}
                </>
              )}
            </div>
            {status !== "loading" && (
              <Link href="/perfil" className={styles.backLink}>
                <i className="fas fa-user" aria-hidden="true"></i>
                Ir para o perfil
              </Link>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
}

export default EmailConfirmationPage;

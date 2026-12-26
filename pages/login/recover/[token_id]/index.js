// pages/login/recover/[token_id]/index.js
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import AppHead from "@/components/AppHead";
import Button from "@/components/Button";
import Layout from "@/components/Layout";
import PasswordField from "@/components/PasswordField";
import StatusMessage from "@/components/StatusMessage";
import useUser from "@/hooks/use-user.js";
import { feedbackFromError } from "@/lib/client/feedback.js";
import {
  checkPasswordResetToken,
  resetPassword,
} from "@/lib/client/password-reset.js";
import {
  PASSWORD_REQUIREMENTS_HINT,
  validatePassword,
  validatePasswordConfirmation,
} from "@/lib/shared/user-validation.js";
import shared from "@/styles/shared.module.css";
import styles from "@/styles/auth.module.css";

const INVALID_LINK = {
  message: "Este link de recuperação é inválido, já foi utilizado ou expirou.",
  action: "Solicite um novo link de recuperação de senha.",
};

function PasswordResetPage() {
  const router = useRouter();
  const { user: currentUser, isLoading: isLoadingUser } = useUser();
  const tokenId = router.query.token_id;

  useEffect(() => {
    if (!isLoadingUser && currentUser) {
      router.replace("/perfil");
    }
  }, [currentUser, isLoadingUser, router]);
  const [status, setStatus] = useState("checking"); // checking | ready | invalid | done
  const [invalidReason, setInvalidReason] = useState(INVALID_LINK);
  const [form, setForm] = useState({ password: "", passwordConfirmation: "" });
  const [touched, setTouched] = useState({
    password: false,
    passwordConfirmation: false,
  });
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!router.isReady || typeof tokenId !== "string") {
      return;
    }

    let isActive = true;

    checkPasswordResetToken(tokenId)
      .then(() => isActive && setStatus("ready"))
      .catch((error) => {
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
  }, [router.isReady, tokenId]);

  const fieldErrors = {
    password: validatePassword(form.password)?.message ?? "",
    passwordConfirmation:
      validatePasswordConfirmation(form.password, form.passwordConfirmation)
        ?.message ?? "",
  };

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFeedback(null);
  }

  function handleBlur(name) {
    setTouched((current) => ({ ...current, [name]: true }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched({ password: true, passwordConfirmation: true });

    if (fieldErrors.password || fieldErrors.passwordConfirmation) {
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      await resetPassword(tokenId, form.password);
      setStatus("done");
    } catch (error) {
      if (error.statusCode === 404) {
        setInvalidReason(INVALID_LINK);
        setStatus("invalid");
        return;
      }
      setFeedback(feedbackFromError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const isInvalid = status === "invalid";
  const isDone = status === "done";
  const isChecking = status === "checking";

  let iconClass = styles.loadingIcon;
  let iconName = "fa-circle-notch fa-spin";
  if (isDone) {
    iconClass = styles.successIcon;
    iconName = "fa-check-circle";
  } else if (isInvalid) {
    iconClass = styles.errorIcon;
    iconName = "fa-exclamation-circle";
  } else if (status === "ready") {
    iconClass = "";
    iconName = "fa-lock";
  }

  return (
    <>
      <AppHead
        title="Redefinir senha"
        description="Escolha uma nova senha para a sua conta do Utilities."
      />
      <Layout>
        <main id="conteudo" tabIndex={-1} className={shared.container}>
          <section className={`${shared.card} ${styles.card}`}>
            <div className={`${shared.icon} ${iconClass}`} aria-hidden="true">
              <i className={`fas ${iconName}`}></i>
            </div>

            <span className={shared.badge}>
              {isDone ? "SENHA ALTERADA" : "RECUPERAÇÃO DE SENHA"}
            </span>

            {isChecking && (
              <>
                <h1>Verificando o link...</h1>
                <p className={styles.description}>
                  Só um instante enquanto confirmamos o seu link.
                </p>
              </>
            )}

            {isInvalid && (
              <>
                <h1>Link indisponível</h1>
                <div className={styles.message} aria-live="polite">
                  <p className={styles.errorMessage}>{invalidReason.message}</p>
                  {invalidReason.action && (
                    <p className={styles.hint}>{invalidReason.action}</p>
                  )}
                </div>
                <Link href="/login/recover" className={styles.backLink}>
                  <i className="fas fa-key" aria-hidden="true"></i>
                  Solicitar novo link
                </Link>
              </>
            )}

            {isDone && (
              <>
                <h1>Tudo pronto!</h1>
                <div className={styles.message} aria-live="polite">
                  <p>Sua senha foi redefinida com sucesso.</p>
                  <p className={styles.hint}>
                    Por segurança, você foi desconectado dos outros
                    dispositivos. Entre com a nova senha.
                  </p>
                </div>
                <Link href="/login" className={styles.backLink}>
                  <i className="fas fa-sign-in-alt" aria-hidden="true"></i>
                  Entrar na conta
                </Link>
              </>
            )}

            {status === "ready" && (
              <>
                <h1>Nova senha</h1>
                <p className={styles.description}>
                  Escolha uma nova senha para a sua conta.
                </p>

                <form
                  className={styles.form}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <PasswordField
                    id="password"
                    label="Nova senha"
                    value={form.password}
                    onChange={handleChange}
                    onBlur={() => handleBlur("password")}
                    error={touched.password ? fieldErrors.password : ""}
                    hint={PASSWORD_REQUIREMENTS_HINT}
                    disabled={isSubmitting}
                  />

                  <PasswordField
                    id="passwordConfirmation"
                    label="Confirmar nova senha"
                    value={form.passwordConfirmation}
                    onChange={handleChange}
                    onBlur={() => handleBlur("passwordConfirmation")}
                    error={
                      touched.passwordConfirmation
                        ? fieldErrors.passwordConfirmation
                        : ""
                    }
                    toggleSubject="confirmação da senha"
                    disabled={isSubmitting}
                  />

                  {feedback && (
                    <div className={styles.feedback} role="alert">
                      <StatusMessage
                        type="inline-error"
                        name={feedback.name}
                        action={feedback.action}
                      >
                        {feedback.message}
                      </StatusMessage>
                    </div>
                  )}

                  <div className={styles.submit}>
                    <Button
                      type="submit"
                      icon="fa-save"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Salvando..." : "Redefinir senha"}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
}

export default PasswordResetPage;

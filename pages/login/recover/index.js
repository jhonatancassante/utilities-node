// pages/login/recover/index.js
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import AppHead from "@/components/AppHead";
import Button from "@/components/Button";
import FieldError from "@/components/FieldError";
import Layout from "@/components/Layout";
import StatusMessage from "@/components/StatusMessage";
import useUser from "@/hooks/use-user.js";
import { feedbackFromError } from "@/lib/client/feedback.js";
import { requestPasswordReset } from "@/lib/client/password-reset.js";
import { validateEmail } from "@/lib/shared/user-validation.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

function PasswordRecoveryRequestPage() {
  const router = useRouter();
  const { user: currentUser, isLoading: isLoadingUser } = useUser();
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!isLoadingUser && currentUser) {
      router.replace("/perfil");
    }
  }, [currentUser, isLoadingUser, router]);

  const [touched, setTouched] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const emailError = validateEmail(email.trim())?.message ?? "";

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched(true);
    setFeedback(null);

    if (emailError) {
      return;
    }

    setIsSubmitting(true);

    try {
      await requestPasswordReset(email.trim());
      setSentEmail(email.trim());
    } catch (error) {
      setFeedback(feedbackFromError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <AppHead
        title="Recuperar senha"
        description="Receba por e-mail um link para redefinir sua senha."
      />
      <Layout>
        <main id="conteudo" tabIndex={-1} className={shared.container}>
          <section className={`${shared.card} ${styles.card}`}>
            {sentEmail ? (
              <>
                <div className={`${shared.icon} ${styles.successIcon}`}>
                  <i className="fas fa-envelope"></i>
                </div>
                <span className={shared.badge}>VERIFIQUE SEU E-MAIL</span>
                <h1>Pedido enviado</h1>
                <div className={styles.message} aria-live="polite">
                  <p>
                    Se <strong>{sentEmail}</strong> estiver cadastrado, você
                    receberá em instantes um e-mail com o link para criar uma
                    nova senha.
                  </p>
                  <p className={styles.hint}>
                    O link vale por 30 minutos. Confira também a caixa de spam.
                  </p>
                </div>
                <Link href="/login" className={styles.backLink}>
                  <i className="fas fa-sign-in-alt" aria-hidden="true"></i>
                  Voltar para o login
                </Link>
              </>
            ) : (
              <>
                <div className={shared.icon} aria-hidden="true">
                  <i className="fas fa-key"></i>
                </div>
                <span className={shared.badge}>RECUPERAÇÃO DE SENHA</span>
                <h1>Esqueci minha senha</h1>
                <p className={styles.description}>
                  Informe o e-mail da sua conta e enviaremos um link para
                  escolher uma nova senha.
                </p>

                <form
                  className={styles.form}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <div className={styles.field}>
                    <label className={shared.label} htmlFor="email">
                      E-mail
                    </label>
                    <input
                      className={shared.input}
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="voce@exemplo.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setFeedback(null);
                      }}
                      onBlur={() => setTouched(true)}
                      aria-invalid={Boolean(touched && emailError)}
                      aria-describedby={
                        touched && emailError ? "email-error" : undefined
                      }
                      disabled={isSubmitting}
                    />
                    <FieldError id="email-error">
                      {touched ? emailError : ""}
                    </FieldError>
                  </div>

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
                      icon="fa-paper-plane"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Enviando..." : "Enviar link"}
                    </Button>
                  </div>
                </form>

                <Link href="/login" className={styles.backLink}>
                  <i className="fas fa-arrow-left" aria-hidden="true"></i>
                  Voltar para o login
                </Link>
              </>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
}

export default PasswordRecoveryRequestPage;

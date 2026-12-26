import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import AccountField from "@/components/AccountField";
import AppHead from "@/components/AppHead";
import Button from "@/components/Button";
import Layout from "@/components/Layout";
import OtpField from "@/components/OtpField";
import PasswordField from "@/components/PasswordField";
import StatusMessage from "@/components/StatusMessage";
import { LOGIN_CODE_LENGTH } from "@/configs/login-code.js";
import useUser from "@/hooks/use-user.js";
import session from "@/lib/client/session.js";
import shared from "@/styles/shared.module.css";
import styles from "@/styles/auth.module.css";

function LoginPage() {
  const router = useRouter();
  const { user: currentUser, isLoading, setUser } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginCodeId, setLoginCodeId] = useState(null);
  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && currentUser) {
      router.replace("/perfil");
    }
  }, [currentUser, isLoading, router]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setFeedback({
        type: "error",
        message: "Informe seu e-mail e sua senha para continuar.",
      });
      return;
    }

    await submit(requestCode);
  }

  async function handleCodeSubmit(event) {
    event.preventDefault();

    if (code.length !== LOGIN_CODE_LENGTH) {
      setFeedback({
        type: "error",
        message: `Informe os ${LOGIN_CODE_LENGTH} dígitos do código.`,
      });
      return;
    }

    await submit(async () => {
      await session.confirmLogin(loginCodeId, code);
      await enter();
    });
  }

  async function handleResend() {
    await submit(async () => {
      await requestCode();
      setFeedback({
        type: "success",
        message: "Enviamos outro código. O anterior não vale mais.",
      });
    });
  }

  async function requestCode() {
    const result = await session.login(email.trim(), password);

    if (!result.login_code_id) {
      await enter();
      return;
    }

    setCode("");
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
    await router.replace("/perfil");
  }

  async function submit(action) {
    setFeedback(null);
    setIsSubmitting(true);

    try {
      await action();
    } catch (error) {
      setFeedback({
        type: "error",
        name: error.name === "BannedUserError" ? error.name : undefined,
        message: error.message,
        action: error.action,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const inlineFeedback = feedback?.type === "error" && !feedback.name && (
    <div className={styles.feedback} role="alert">
      <StatusMessage type="inline-error" action={feedback.action}>
        {feedback.message}
      </StatusMessage>
    </div>
  );

  return (
    <>
      <AppHead title="Entrar" description="Acesse sua conta do Utilities." />
      <Layout>
        <main id="conteudo" tabIndex={-1} className={shared.container}>
          <section className={`${shared.card} ${styles.card}`}>
            {loginCodeId ? (
              <>
                <div className={shared.icon} aria-hidden="true">
                  <i className="fas fa-envelope"></i>
                </div>
                <span className={shared.badge}>VERIFIQUE SEU E-MAIL</span>
                <h1>Confirme o acesso</h1>
                <p className={styles.description}>
                  Enviamos um código de {LOGIN_CODE_LENGTH} dígitos para{" "}
                  <strong>{email.trim()}</strong>. Ele vale por 10 minutos.
                  Confira também a caixa de spam.
                </p>

                <form
                  className={styles.form}
                  onSubmit={handleCodeSubmit}
                  noValidate
                >
                  <OtpField
                    id="code"
                    label="Código de acesso"
                    length={LOGIN_CODE_LENGTH}
                    value={code}
                    onChange={setCode}
                    readOnly={isSubmitting}
                    autoFocus
                  />

                  {inlineFeedback}

                  <div className={styles.submit}>
                    <Button
                      type="submit"
                      icon="fa-check"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Aguarde..." : "Confirmar"}
                    </Button>
                  </div>
                </form>

                <div className={styles.codeActions}>
                  <Button
                    variant="outline"
                    onClick={handleResend}
                    disabled={isSubmitting}
                  >
                    Enviar outro código
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setLoginCodeId(null);
                      setFeedback(null);
                    }}
                    disabled={isSubmitting}
                  >
                    Voltar
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className={shared.icon} aria-hidden="true">
                  <i className="fas fa-sign-in-alt"></i>
                </div>
                <span className={shared.badge}>BEM-VINDO DE VOLTA</span>
                <h1>Entrar</h1>
                <p className={styles.description}>
                  Informe os dados da sua conta para acessar o Utilities.
                </p>
                <form
                  className={styles.form}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <AccountField
                    id="email"
                    label="E-mail"
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="voce@exemplo.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={isSubmitting}
                    required
                  />

                  <PasswordField
                    id="password"
                    label="Senha"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Digite sua senha"
                    disabled={isSubmitting}
                    required
                  />

                  <p className={styles.forgotPrompt}>
                    <Link href="/login/recover">Esqueci minha senha</Link>
                  </p>

                  {inlineFeedback}

                  <div className={styles.submit}>
                    <Button
                      type="submit"
                      icon="fa-sign-in-alt"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Entrando..." : "Entrar"}
                    </Button>
                  </div>
                </form>
                <p className={styles.prompt}>
                  Ainda não possui uma conta?{" "}
                  <Link href="/cadastro">Criar conta</Link>
                </p>
              </>
            )}

            {feedback && (feedback.name || feedback.type === "success") && (
              <StatusMessage
                type={feedback.type}
                name={feedback.name}
                action={feedback.action}
              >
                {feedback.message}
              </StatusMessage>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
}

export default LoginPage;

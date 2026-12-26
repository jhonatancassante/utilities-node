// pages/cadastro/index.js
import { useState } from "react";
import Link from "next/link";

import AccountField from "@/components/AccountField";
import AppHead from "@/components/AppHead";
import Button from "@/components/Button";
import Layout from "@/components/Layout";
import PasswordField from "@/components/PasswordField";
import StatusMessage from "@/components/StatusMessage";
import ProfilePhotoField from "@/components/ProfilePhotoField";
import { feedbackFromError } from "@/lib/client/feedback.js";
import requestAPI from "@/lib/client/api.js";
import {
  validateUsername,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  PASSWORD_REQUIREMENTS_HINT,
} from "@/lib/shared/user-validation.js";
import shared from "@/styles/shared.module.css";
import styles from "@/styles/auth.module.css";

const INITIAL_FORM = {
  name: "",
  username: "",
  email: "",
  password: "",
  passwordConfirmation: "",
};

const INITIAL_TOUCHED = {
  name: false,
  username: false,
  email: false,
  password: false,
  passwordConfirmation: false,
};

function getFieldErrors(form) {
  return {
    name:
      !form.name.trim() || form.name.trim().length > 150
        ? "Informe um nome com até 150 caracteres."
        : "",
    username: validateUsername(form.username.trim())?.message ?? "",
    email: validateEmail(form.email.trim())?.message ?? "",
    password: validatePassword(form.password)?.message ?? "",
    passwordConfirmation:
      validatePasswordConfirmation(form.password, form.passwordConfirmation)
        ?.message ?? "",
  };
}

function RegistrationPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [profilePhoto, setProfilePhoto] = useState("");
  const [touched, setTouched] = useState(INITIAL_TOUCHED);
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const fieldErrors = getFieldErrors(form);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
    setFeedback(null);
  }

  function handleBlur(name) {
    setTouched((currentTouched) => ({
      ...currentTouched,
      [name]: true,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setTouched({
      name: true,
      username: true,
      email: true,
      password: true,
      passwordConfirmation: true,
    });

    if (Object.values(fieldErrors).some(Boolean)) {
      setFeedback(null);
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      await requestAPI("/api/v1/users", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
          ...(profilePhoto ? { profile_photo: profilePhoto } : {}),
        }),
      });

      setRegisteredEmail(form.email.trim());
    } catch (error) {
      setFeedback(feedbackFromError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function fieldProps(name) {
    return {
      id: name,
      value: form[name],
      onChange: handleChange,
      onBlur: () => handleBlur(name),
      error: touched[name] ? fieldErrors[name] : "",
      disabled: isSubmitting,
    };
  }

  return (
    <>
      <AppHead
        title="Criar conta"
        description="Crie sua conta para utilizar os recursos do Utilities."
      />

      <Layout>
        <main id="conteudo" tabIndex={-1} className={shared.container}>
          <section className={`${shared.card} ${styles.card}`}>
            {registeredEmail ? (
              <RegistrationSuccess email={registeredEmail} />
            ) : (
              <>
                <div className={shared.icon} aria-hidden="true">
                  <i className="fas fa-user-plus"></i>
                </div>

                <span className={shared.badge}>NOVA CONTA</span>
                <h1>Criar conta</h1>
                <p className={styles.description}>
                  Preencha os dados abaixo para criar sua conta no Utilities.
                </p>

                <form
                  className={styles.form}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <ProfilePhotoField
                    value={profilePhoto}
                    onChange={setProfilePhoto}
                    disabled={isSubmitting}
                  />

                  <AccountField
                    {...fieldProps("name")}
                    label="Nome"
                    autoComplete="name"
                    placeholder="Seu nome completo"
                    maxLength={150}
                    hint="Informe seu nome, com até 150 caracteres."
                  />

                  <AccountField
                    {...fieldProps("username")}
                    label="Nome de usuário"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="Como deseja ser identificado?"
                    hint="De 3 a 30 caracteres. Letras, números, hífen (-) e sublinhado (_)."
                  />

                  <AccountField
                    {...fieldProps("email")}
                    label="E-mail"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="voce@exemplo.com"
                    hint="Endereço de e-mail válido, com até 254 caracteres."
                  />

                  <PasswordField
                    {...fieldProps("password")}
                    label="Senha"
                    hint={PASSWORD_REQUIREMENTS_HINT}
                    placeholder="Crie uma senha com pelo menos 16 caracteres"
                  />

                  <PasswordField
                    {...fieldProps("passwordConfirmation")}
                    label="Confirmar senha"
                    toggleSubject="confirmação da senha"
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
                      icon="fa-user-plus"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Criando conta..." : "Criar conta"}
                    </Button>
                  </div>
                </form>

                <p className={styles.prompt}>
                  Já possui uma conta? <Link href="/login">Entrar</Link>
                </p>
              </>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
}

function RegistrationSuccess({ email }) {
  return (
    <>
      <div
        className={`${shared.icon} ${styles.successIcon}`}
        aria-hidden="true"
      >
        <i className="fas fa-envelope"></i>
      </div>

      <span className={shared.badge}>CADASTRO RECEBIDO</span>
      <h1>Quase lá!</h1>
      <div className={styles.message}>
        <p>
          Sua conta foi criada. Enviamos um e-mail para <strong>{email}</strong>{" "}
          com as instruções para ativá-la.
        </p>
        <p className={styles.hint}>
          O link de ativação é válido por 15 minutos. Confira também sua caixa
          de spam ou lixo eletrônico.
        </p>
      </div>
      <Link href="/" className={styles.backLink}>
        Voltar para o início
      </Link>
    </>
  );
}

export default RegistrationPage;

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import AccountField from "@/components/AccountField";
import Button from "@/components/Button";
import Layout from "@/components/Layout";
import Modal from "@/components/Modal";
import PasswordField from "@/components/PasswordField";
import StatusMessage from "@/components/StatusMessage";
import ProfilePhotoField from "@/components/ProfilePhotoField";
import useUser from "@/hooks/use-user.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import requestAPI, { type CurrentUser } from "@/lib/client/api.ts";
import {
  validateUsername,
  validateEmail,
  validatePassword,
  PASSWORD_REQUIREMENTS_HINT,
} from "@/lib/shared/user-validation.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

function ProfilePage() {
  const router = useRouter();
  const { user, error, isLoading, setUser } = useUser();

  useEffect(() => {
    if (!isLoading && !user && !error) {
      router.replace("/login");
    }
  }, [error, isLoading, router, user]);

  return (
    <Layout>
      <main id="content" tabIndex={-1} className={shared.container}>
        {isLoading || (!user && !error) ? (
          <section
            className={`${shared.card} ${styles.card}`}
            aria-live="polite"
          >
            <p>Carregando seus dados...</p>
          </section>
        ) : error ? (
          <section className={`${shared.card} ${styles.card}`}>
            <StatusMessage
              type="critical"
              name={error.statusCode ? error.name : undefined}
              action={error.action}
            >
              {error.statusCode
                ? error.message
                : "Não foi possível carregar os dados da sua conta."}
            </StatusMessage>
          </section>
        ) : user ? (
          <ProfileForm key={user.id} user={user} onUpdated={setUser} />
        ) : null}
      </main>
    </Layout>
  );
}

type FieldName = keyof ReturnType<typeof getInitialForm>;

function getInitialForm(user: CurrentUser) {
  return {
    username: user.username,
    name: user.name ?? "",
    email: user.email,
    currentPassword: "",
    password: "",
    passwordConfirmation: "",
  };
}

function ProfileForm({
  user,
  onUpdated,
}: {
  user: CurrentUser;
  onUpdated: (user: CurrentUser) => void;
}) {
  const originalProfilePhotoUrl = user.profile_photo_url?.replace(
    "/c_fill,g_center,h_256,w_256/",
    "/",
  );
  const [form, setForm] = useState(() => getInitialForm(user));
  const [isEditing, setIsEditing] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [isPhotoEditorOpen, setIsPhotoEditorOpen] = useState(false);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState<Feedback | null>(null);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPhotoPreviewOpen, setIsPhotoPreviewOpen] = useState(false);

  const needsCurrentPassword =
    Boolean(form.password) || form.email.trim() !== user.email;
  const errors = {
    name:
      !form.name.trim() || form.name.trim().length > 150
        ? "Informe um nome com até 150 caracteres."
        : "",
    username: validateUsername(form.username.trim())?.message ?? "",
    email: validateEmail(form.email.trim())?.message ?? "",
    password: form.password
      ? (validatePassword(form.password)?.message ?? "")
      : "",
    passwordConfirmation:
      !form.password && form.passwordConfirmation
        ? "Informe a nova senha antes de confirmá-la."
        : form.password && !form.passwordConfirmation
          ? "Confirme a nova senha."
          : form.password && form.password !== form.passwordConfirmation
            ? "As senhas informadas não coincidem."
            : "",
    currentPassword:
      needsCurrentPassword && !form.currentPassword
        ? "Informe sua senha atual."
        : "",
  };

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFeedback(null);
  }

  function handleBlur(name: FieldName) {
    setTouched((current) => ({ ...current, [name]: true }));
  }

  function handleEdit(event: React.MouseEvent) {
    event.preventDefault();

    setForm(getInitialForm(user));

    setTouched({});
    setFeedback(null);
    setIsEditing(true);
  }

  function handleCancel() {
    setForm(getInitialForm(user));
    setTouched({});
    setFeedback(null);
    setIsEditing(false);
  }

  async function handleSavePhoto() {
    if (!profilePhoto || isSavingPhoto) {
      return;
    }

    setIsSavingPhoto(true);
    setPhotoFeedback(null);

    try {
      const savedUser = await requestAPI<CurrentUser>(
        `/api/v1/users/${encodeURIComponent(user.username)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ profile_photo: profilePhoto }),
        },
      );

      onUpdated({
        ...user,
        profile_photo_url: savedUser.profile_photo_url,
      });
      setProfilePhoto("");
      setIsPhotoEditorOpen(false);
    } catch (error) {
      setPhotoFeedback({
        ...feedbackFromError(error),
      });
    } finally {
      setIsSavingPhoto(false);
    }
  }

  function handleClosePhotoEditor() {
    if (isSavingPhoto) {
      return;
    }
    setProfilePhoto("");
    setPhotoFeedback(null);
    setIsPhotoEditorOpen(false);
  }

  function fieldProps(name: FieldName) {
    return {
      id: name,
      value: form[name],
      onChange: handleChange,
      onBlur: () => handleBlur(name),
      error: isEditing && touched[name] ? errors[name] : "",
      disabled: !isEditing || isSubmitting,
    };
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setTouched({
      name: true,
      username: true,
      email: true,
      currentPassword: true,
      password: true,
      passwordConfirmation: true,
    });

    if (Object.values(errors).some(Boolean)) {
      setFeedback(null);
      return;
    }

    const payload: Partial<
      Record<
        "name" | "username" | "email" | "password" | "current_password",
        string
      >
    > = {};

    if (form.name.trim() !== user.name) {
      payload.name = form.name.trim();
    }
    if (form.username.trim() !== user.username) {
      payload.username = form.username.trim();
    }
    if (form.email.trim() !== user.email) {
      payload.email = form.email.trim();
    }
    if (form.password) {
      payload.password = form.password;
    }
    if (needsCurrentPassword) {
      payload.current_password = form.currentPassword;
    }
    if (Object.keys(payload).length === 0) {
      handleCancel();
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const savedUser = await requestAPI<CurrentUser>(
        `/api/v1/users/${encodeURIComponent(user.username)}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        },
      );

      const updatedUser = {
        ...user,
        username: payload.username ?? user.username,
        name: payload.name ?? user.name,
        profile_photo_url:
          savedUser.profile_photo_url ?? user.profile_photo_url,
      };

      onUpdated(updatedUser);
      setForm(getInitialForm(updatedUser));
      if (payload.email) {
        setPendingEmail(payload.email);
      }
      setTouched({});
      setIsEditing(false);
    } catch (error) {
      setFeedback(feedbackFromError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={`${shared.card} ${styles.card}`}>
      <div className={styles.profileAvatarWrapper}>
        {user.profile_photo_url ? (
          <button
            className={styles.profileAvatar}
            type="button"
            aria-label="Ampliar foto de perfil"
            onClick={() => setIsPhotoPreviewOpen(true)}
          >
            <Image
              src={user.profile_photo_url}
              alt=""
              width={176}
              height={176}
              unoptimized
              loading="eager"
            />
          </button>
        ) : (
          <div className={styles.profileAvatar} aria-hidden="true">
            {user.username.slice(0, 2).toUpperCase()}
          </div>
        )}
        <button
          className={styles.editPhotoButton}
          type="button"
          aria-label="Alterar foto de perfil"
          title="Alterar foto"
          onClick={() => setIsPhotoEditorOpen(true)}
        >
          <i className="fas fa-pen" aria-hidden="true"></i>
          <span>Alterar foto</span>
        </button>
      </div>
      {isPhotoEditorOpen && (
        <Modal
          title="Alterar foto de perfil"
          onClose={handleClosePhotoEditor}
          closeOnBackdrop={!isSavingPhoto}
          closeOnEscape={!isSavingPhoto}
        >
          <p className={styles.photoEditorHint}>
            Escolha uma imagem e ajuste o enquadramento antes de salvar.
          </p>
          <ProfilePhotoField
            value={profilePhoto}
            initialUrl={user.profile_photo_url}
            onChange={(value) => {
              setProfilePhoto(value);
              setPhotoFeedback(null);
            }}
            disabled={isSavingPhoto}
          />
          {photoFeedback && (
            <div className={styles.feedback} role="alert">
              <StatusMessage
                type="inline-error"
                name={photoFeedback.name}
                action={photoFeedback.action}
              >
                {photoFeedback.message}
              </StatusMessage>
            </div>
          )}
          <div className={styles.photoEditorActions}>
            <Button
              type="button"
              variant="danger"
              icon="fa-times"
              onClick={handleClosePhotoEditor}
              disabled={isSavingPhoto}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              icon="fa-save"
              onClick={handleSavePhoto}
              disabled={!profilePhoto || isSavingPhoto}
            >
              {isSavingPhoto ? "Salvando..." : "Salvar foto"}
            </Button>
          </div>
        </Modal>
      )}
      {isPhotoPreviewOpen && (
        <Modal
          title="Foto de perfil"
          onClose={() => setIsPhotoPreviewOpen(false)}
        >
          <Image
            className={styles.photoPreview}
            src={originalProfilePhotoUrl!}
            alt={`Foto de perfil de ${user.username}`}
            width={1024}
            height={1024}
            unoptimized
            loading="eager"
          />
        </Modal>
      )}
      <span className={shared.badge}>{user.position || "Não informado"}</span>
      <h1>Meu perfil</h1>
      <p className={styles.description}>
        {isEditing
          ? "Atualize as informações da sua conta."
          : "Confira as informações da sua conta."}
      </p>

      {pendingEmail && (
        <p className={shared.infoBox} role="status">
          Enviamos um link de confirmação para <strong>{pendingEmail}</strong>.
          O e-mail da conta só muda depois que você abrir esse link.
        </p>
      )}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <AccountField
          {...fieldProps("name")}
          label="Nome"
          autoComplete="name"
          maxLength={150}
        />

        <AccountField
          {...fieldProps("username")}
          label="Nome de usuário"
          autoComplete="username"
          hint={
            isEditing
              ? "De 3 a 30 caracteres. Letras sem acento, números, hífen e sublinhado."
              : undefined
          }
        />

        <AccountField
          {...fieldProps("email")}
          label="E-mail"
          type="email"
          autoComplete="email"
          hint={
            isEditing
              ? "Ao trocar, enviaremos um link de confirmação para o novo endereço."
              : undefined
          }
        />

        {isEditing && (
          <>
            <div className={styles.divider}>
              <span>Alterar senha</span>
              <small>Deixe em branco se não quiser trocar sua senha.</small>
            </div>

            <PasswordField
              {...fieldProps("password")}
              label="Nova senha"
              hint={PASSWORD_REQUIREMENTS_HINT}
            />

            <PasswordField
              {...fieldProps("passwordConfirmation")}
              label="Confirmar nova senha"
              toggleSubject="confirmação da senha"
            />

            {needsCurrentPassword && (
              <PasswordField
                {...fieldProps("currentPassword")}
                label="Senha atual"
                autoComplete="current-password"
                toggleSubject="senha atual"
                hint="Necessária para alterar o e-mail ou a senha."
              />
            )}
          </>
        )}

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

        <div className={styles.formActions}>
          {isEditing ? (
            <>
              <Button
                key="save"
                type="submit"
                icon="fa-save"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Salvando..." : "Salvar alterações"}
              </Button>

              <Button
                key="cancel"
                type="button"
                variant="danger"
                icon="fa-times"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
            </>
          ) : (
            <Button
              key="edit"
              type="button"
              icon="fa-edit"
              onClick={handleEdit}
            >
              Editar informações
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}

export default ProfilePage;

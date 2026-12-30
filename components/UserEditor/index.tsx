"use client";

import type { RememberedUser } from "@/lib/client/remembered-user.ts";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Ban, Clock, Lock, LockOpen, Save, Trash2, X } from "lucide-react";

import ConfirmDialog from "@/components/ConfirmDialog";
import AccountField from "@/components/AccountField";
import { Button } from "@/components/ui/button";
import FeaturesPicker from "@/components/FeaturesPicker";
import PasswordField from "@/components/PasswordField";
import StatusMessage from "@/components/StatusMessage";
import requestAPI, {
  type ManagedUser,
  type PositionItem,
} from "@/lib/client/api.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import {
  canGrantRole,
  canManageUser,
  findMissingFeatures,
} from "@/models/authorization.ts";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/shared/user-validation.ts";
import type { UserRole } from "@/models/user.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";
import RoleSelect from "./RoleSelect.tsx";
import TimeoutModal from "./TimeoutModal.tsx";

const EDIT_FEATURES = [
  "update:user:others",
  "update:user:features",
  "update:user:role",
  "update:user:status",
];

type TextField =
  | "username"
  | "name"
  | "position"
  | "email"
  | "currentPassword"
  | "password"
  | "passwordConfirmation";
type UserForm = Record<TextField, string> & {
  features: string[];
  role: UserRole | null;
};
type FieldErrors = Partial<Record<TextField, string>>;
type EditorFeedback = Omit<Feedback, "type"> & {
  id?: number;
  type: Feedback["type"] | "critical";
};

type UserEditorProps = {
  user: ManagedUser;
  currentUser: RememberedUser;
  onUpdated: (user: ManagedUser) => Promise<void>;
  onBanStatusChanged: (user: ManagedUser, message?: string) => Promise<void>;
  canManageUserStatus: boolean;
  canManageUserData: boolean;
  canManageEmailAndPosition: boolean;
  canManageUserFeatures: boolean;
  canManageUserRole: boolean;
  onCancel: () => void;
};

function UserEditor({
  user,
  currentUser,
  onUpdated,
  onBanStatusChanged,
  canManageUserStatus,
  canManageUserData,
  canManageEmailAndPosition,
  canManageUserFeatures,
  canManageUserRole,
  onCancel,
}: UserEditorProps) {
  const isEditingSelf = user.id === currentUser.id;
  const hasEditFeature = EDIT_FEATURES.some((name) =>
    currentUser.features.includes(name),
  );
  const [form, setForm] = useState<UserForm>({
    username: user.username,
    name: user.name ?? "",
    position: user.position ?? "",
    email: user.email,
    currentPassword: "",
    password: "",
    passwordConfirmation: "",
    features: [...user.standalone_features],
    role: user.role,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingBan, setIsUpdatingBan] = useState(false);
  const [isTimeoutModalOpen, setIsTimeoutModalOpen] = useState(false);
  const [confirming, setConfirming] = useState<"ban" | "photo" | null>(null);
  const [feedback, setFeedback] = useState<EditorFeedback | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [positions, setPositions] = useState<Pick<PositionItem, "name">[]>([]);
  const [isLoadingPositions, setIsLoadingPositions] = useState(
    canManageEmailAndPosition,
  );

  useEffect(() => {
    if (!canManageEmailAndPosition) {
      return undefined;
    }
    let isMounted = true;
    requestAPI<Pick<PositionItem, "name">[]>("/api/v1/admin/users/positions")
      .then((availablePositions) => {
        if (isMounted) {
          setPositions(availablePositions);
        }
      })
      .catch((requestError) => {
        if (!isMounted) {
          return;
        }
        setFeedback(feedbackFromError(requestError));
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingPositions(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [canManageEmailAndPosition]);

  function updateField(name: TextField, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
    setFeedback(null);
    setFieldErrors((current) => {
      if (
        !current[name] &&
        !(name === "password" && current.passwordConfirmation)
      ) {
        return current;
      }
      const rest = { ...current };
      delete rest[name];
      if (name === "password") {
        delete rest.passwordConfirmation;
      }
      return rest;
    });
  }

  function fieldProps(name: TextField, id: string) {
    return {
      id,
      value: form[name],
      onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
        updateField(name, event.target.value),
      error: fieldErrors[name],
      disabled: isSaving,
    };
  }

  const needsCurrentPassword =
    isEditingSelf &&
    (Boolean(form.password) || form.email.trim() !== user.email);

  function toggleFeature(featureName: string) {
    setForm((current) => ({
      ...current,
      features: current.features.includes(featureName)
        ? current.features.filter((feature) => feature !== featureName)
        : [...current.features, featureName],
    }));
    setFeedback(null);
  }

  // As features que o perfil de acesso dá ficam travadas: voltam a como estavam na conta.
  function changeRole(role: UserRole | null) {
    const isFromRole = (name: string) => Boolean(role?.features.includes(name));
    setForm((current) => ({
      ...current,
      role,
      features: [
        ...current.features.filter((name) => !isFromRole(name)),
        ...user.standalone_features.filter(isFromRole),
      ],
    }));
    setFeedback(null);
  }

  function handleCancel() {
    setForm({
      username: user.username,
      name: user.name ?? "",
      position: user.position ?? "",
      email: user.email,
      currentPassword: "",
      password: "",
      passwordConfirmation: "",
      features: [...user.standalone_features],
      role: user.role,
    });
    setFeedback(null);
    onCancel();
  }

  async function handleToggleBan() {
    if (!canManageUserStatus || isEditingSelf || isUpdatingBan || isSaving) {
      return;
    }

    const isBanned = Boolean(user.banned_at);
    setIsUpdatingBan(true);
    setFeedback(null);

    try {
      const updatedUser = await requestAPI<ManagedUser>(
        `/api/v1/admin/users/${encodeURIComponent(user.username)}/ban`,
        { method: isBanned ? "DELETE" : "POST" },
      );
      await onBanStatusChanged(updatedUser);
    } catch (requestError) {
      setFeedback((current) => ({
        id: (current?.id ?? 0) + 1,
        ...feedbackFromError(requestError),
      }));
    } finally {
      setIsUpdatingBan(false);
    }
  }

  async function handleRemovePhoto() {
    setIsSaving(true);
    setFeedback(null);

    try {
      const updatedUser = await requestAPI<ManagedUser>(
        `/api/v1/admin/users/${encodeURIComponent(user.username)}/photo`,
        { method: "DELETE" },
      );
      await onUpdated(updatedUser);
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors: FieldErrors = {};
    if (!form.name.trim() || form.name.trim().length > 150) {
      errors.name = "Informe um nome com até 150 caracteres.";
    }
    const usernameError = validateUsername(form.username.trim());
    if (usernameError) {
      errors.username = usernameError.message;
    }
    const emailError =
      form.email.trim() !== user.email
        ? validateEmail(form.email.trim())
        : null;
    if (emailError) {
      errors.email = emailError.message;
    }
    const passwordError = form.password
      ? validatePassword(form.password)
      : null;
    if (passwordError) {
      errors.password = passwordError.message;
    } else if (!form.password && form.passwordConfirmation) {
      errors.password = "Informe a nova senha antes de confirmá-la.";
    } else if (form.password && !form.passwordConfirmation) {
      errors.passwordConfirmation = "Confirme a nova senha.";
    } else if (form.password && form.password !== form.passwordConfirmation) {
      errors.passwordConfirmation = "As senhas informadas não coincidem.";
    }

    if (needsCurrentPassword && !form.currentPassword) {
      errors.currentPassword = "Informe sua senha atual.";
    }

    const firstInvalid = (
      [
        "name",
        "username",
        "email",
        "password",
        "passwordConfirmation",
        "currentPassword",
      ] as const
    ).find((field) => errors[field]);
    setFieldErrors(errors);
    if (firstInvalid) {
      setFeedback(null);
      const ids = {
        name: "edit-name",
        username: "edit-username",
        email: "edit-email",
        password: "edit-password",
        passwordConfirmation: "edit-password-confirmation",
        currentPassword: "edit-current-password",
      };
      document.getElementById(ids[firstInvalid])?.focus();
      return;
    }

    const payload: Partial<
      Record<
        | "name"
        | "position"
        | "username"
        | "email"
        | "password"
        | "current_password",
        string
      >
    > & { features?: string[]; role_id?: string | null } = {};
    if (form.name.trim() !== user.name) {
      payload.name = form.name.trim();
    }
    if (form.position !== (user.position ?? "")) {
      payload.position = form.position;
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

    if (canManageUserFeatures) {
      const currentFeatures = [...user.standalone_features].sort();
      const nextFeatures = [...new Set(form.features)].sort();
      if (JSON.stringify(currentFeatures) !== JSON.stringify(nextFeatures)) {
        payload.features = nextFeatures;
      }
    }

    if (canManageUserRole && form.role?.id !== user.role?.id) {
      payload.role_id = form.role?.id ?? null;
    }

    if (Object.keys(payload).length === 0) {
      handleCancel();
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    try {
      const updatedUser = await requestAPI<ManagedUser>(
        `/api/v1/admin/users/${encodeURIComponent(user.username)}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        },
      );
      await onUpdated(updatedUser);
    } catch (requestError) {
      setFeedback((current) => ({
        id: (current?.id ?? 0) + 1,
        ...feedbackFromError(requestError),
      }));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className={styles.editor} aria-label="Editar usuário">
      <div className={styles.sectionHeading}>
        <div>
          <h2>Dados do usuário</h2>
          {canManageUserData && (
            <span>Altere os campos desejados e salve as alterações.</span>
          )}
        </div>
        <span className={styles.userId}>ID: {user.id}</span>
      </div>

      {hasEditFeature && !canManageUser(currentUser, user) && (
        <p className={styles.levelNotice}>
          <Lock />
          {canManageUserData
            ? "Esta conta tem o mesmo nível que a sua: você só pode alterar o nome, o nome de usuário, a foto e a senha."
            : "Você só pode consultar esta conta: o perfil de acesso dela tem nível igual ou superior ao seu."}
        </p>
      )}

      {canManageUserStatus && (
        <div className={styles.banActions}>
          <Button
            variant={user.banned_at ? "default" : "destructive"}
            onClick={() =>
              user.banned_at ? handleToggleBan() : setConfirming("ban")
            }
            disabled={isEditingSelf || isSaving || isUpdatingBan}
          >
            {user.banned_at ? <LockOpen /> : <Ban />}
            {isUpdatingBan
              ? user.banned_at
                ? "Desbanindo..."
                : "Banindo..."
              : user.banned_at
                ? "Desbanir usuário"
                : "Banir usuário"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsTimeoutModalOpen(true)}
            disabled={
              isEditingSelf ||
              isSaving ||
              isUpdatingBan ||
              (Boolean(user.banned_at) &&
                !(
                  user.timeout_until &&
                  new Date(user.timeout_until) > new Date()
                ))
            }
          >
            <Clock />
            {user.timeout_until && new Date(user.timeout_until) > new Date()
              ? "Gerenciar suspensão"
              : "Suspender"}
          </Button>
          {isEditingSelf && (
            <small>
              Não é permitido banir ou suspender a própria conta administrativa.
            </small>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {user.profile_photo_url && (
          <div className={styles.profilePhoto}>
            <Image
              src={user.profile_photo_url}
              alt={`Foto de perfil de ${user.username}`}
              width={88}
              height={88}
              unoptimized
            />
            <div>
              <strong>Foto de perfil</strong>
              <small>A imagem atual desta conta.</small>
              {canManageUserData && (
                <Button
                  variant="destructive"
                  disabled={isSaving}
                  onClick={() => setConfirming("photo")}
                >
                  <Trash2 />
                  Remover foto de perfil
                </Button>
              )}
            </div>
          </div>
        )}
        {canManageUserData && (
          <div className={styles.formGrid}>
            <AccountField
              {...fieldProps("name", "edit-name")}
              label="Nome"
              maxLength={150}
            />
            {canManageEmailAndPosition && (
              <div className={styles.field}>
                <label className={shared.label} htmlFor="edit-position">
                  Cargo
                </label>
                <select
                  className={shared.input}
                  id="edit-position"
                  value={form.position}
                  onChange={(event) =>
                    updateField("position", event.target.value)
                  }
                  disabled={isSaving || isLoadingPositions}
                >
                  <option value="">Selecione um cargo</option>
                  {form.position &&
                    !positions.some((item) => item.name === form.position) && (
                      <option value={form.position} disabled>
                        {form.position} (não cadastrado)
                      </option>
                    )}
                  {positions.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {isLoadingPositions && <small>Carregando cargos...</small>}
              </div>
            )}
            <AccountField
              {...fieldProps("username", "edit-username")}
              label="Nome de usuário"
            />
            {canManageEmailAndPosition && (
              <AccountField
                {...fieldProps("email", "edit-email")}
                label="E-mail"
                type="email"
                hint={
                  isEditingSelf
                    ? "Ao trocar, enviaremos um link de confirmação para o novo endereço."
                    : undefined
                }
              />
            )}
          </div>
        )}

        {canManageUserData && (
          <div className={styles.passwordSection}>
            <h3>Alterar senha</h3>
            <p>Deixe os campos em branco para manter a senha atual.</p>
            <div className={styles.formGrid}>
              <PasswordField
                {...fieldProps("password", "edit-password")}
                label="Nova senha"
              />
              <PasswordField
                {...fieldProps(
                  "passwordConfirmation",
                  "edit-password-confirmation",
                )}
                label="Confirmar nova senha"
                toggleSubject="confirmação da senha"
              />
              {needsCurrentPassword && (
                <PasswordField
                  {...fieldProps("currentPassword", "edit-current-password")}
                  label="Sua senha atual"
                  autoComplete="current-password"
                  toggleSubject="senha atual"
                  hint="Necessária para alterar o próprio e-mail ou senha."
                />
              )}
            </div>
          </div>
        )}

        {canManageUserData && (
          <div className={styles.formActions}>
            <Button type="submit" disabled={isSaving}>
              <Save />
              {isSaving ? "Salvando..." : "Salvar alterações"}
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isSaving}
            >
              <X />
              Cancelar
            </Button>
          </div>
        )}

        {canManageUserRole && (
          <RoleSelect
            role={form.role}
            canGrant={(role) =>
              role.id === user.role?.id || canGrantRole(currentUser, role)
            }
            onChange={changeRole}
            onError={setFeedback}
            disabled={isSaving}
          />
        )}

        {canManageUserFeatures && (
          <FeaturesPicker
            description="Marque as permissões avulsas desta conta. As do perfil de acesso já vêm incluídas. Para agir sobre outras contas, a pessoa também precisa de um perfil de acesso de nível maior que o delas."
            canGrant={(name) =>
              user.standalone_features.includes(name) ||
              findMissingFeatures(currentUser, [name]).length === 0
            }
            role={form.role}
            selected={form.features}
            onToggle={toggleFeature}
            onError={setFeedback}
            isEditingSelf={isEditingSelf}
            disabled={isSaving}
          />
        )}

        {feedback &&
          (feedback.type === "critical" ? (
            <StatusMessage
              type="critical"
              name={feedback.name}
              action={feedback.action}
            >
              {feedback.message}
            </StatusMessage>
          ) : (
            <div className={styles.feedback} role="status">
              <StatusMessage
                type="inline-error"
                name={feedback.name}
                action={feedback.action}
              >
                {feedback.message}
              </StatusMessage>
            </div>
          ))}

        {(canManageUserFeatures || canManageUserRole) && (
          <div className={styles.formActions}>
            <Button type="submit" disabled={isSaving}>
              <Save />
              {isSaving ? "Salvando..." : "Salvar alterações"}
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isSaving}
            >
              <X />
              Cancelar
            </Button>
          </div>
        )}
      </form>

      {confirming && (
        <ConfirmDialog
          open
          onOpenChange={() => setConfirming(null)}
          title={
            confirming === "ban" ? "Banir usuário?" : "Remover foto de perfil?"
          }
          confirmLabel={confirming === "ban" ? "Banir" : "Remover"}
          onConfirm={confirming === "ban" ? handleToggleBan : handleRemovePhoto}
          destructive
        >
          {confirming === "ban"
            ? `Deseja banir ${user.username}? As sessões abertas são encerradas e a conta não entra mais no site até ser desbanida.`
            : `Deseja remover a foto de perfil de ${user.username}? Não é possível desfazer: para voltar a ter foto, a pessoa precisa enviar outra.`}
        </ConfirmDialog>
      )}

      {isTimeoutModalOpen && (
        <TimeoutModal
          user={user}
          onClose={() => setIsTimeoutModalOpen(false)}
          onChanged={onBanStatusChanged}
        />
      )}
    </section>
  );
}

export default UserEditor;

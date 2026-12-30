"use client";

import type { RememberedUser } from "@/lib/client/remembered-user.ts";
import { useState, type FormEvent } from "react";
import { Save, X } from "lucide-react";

import AccountField from "@/components/AccountField";
import { Button } from "@/components/ui/button";
import CheckboxField from "@/components/CheckboxField";
import FeaturesPicker from "@/components/FeaturesPicker";
import FieldError from "@/components/FieldError";
import StatusMessage from "@/components/StatusMessage";
import { ADMIN_LEVEL, DEFAULT_LEVEL } from "@/configs/features.ts";
import type { RoleItem } from "@/lib/client/api.ts";
import { feedbackFromError, type Feedback } from "@/lib/client/feedback.ts";
import { findMissingFeatures } from "@/models/authorization.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

type RoleInput = Pick<
  RoleItem,
  "name" | "description" | "features" | "level" | "can_edit_same_level"
>;

// Formulário de cadastro e edição de perfis de acesso. `onSubmit` devolve o erro da
// requisição, quando houver. `currentUser`: quem edita, que só mexe em níveis abaixo
// do seu e só dá as features que tem.
function RoleForm({
  role,
  currentUser,
  onSubmit,
  onCancel,
  isSaving,
}: {
  role?: Partial<RoleItem> | null;
  currentUser: RememberedUser;
  onSubmit: (role: RoleInput) => Promise<unknown>;
  onCancel: () => void;
  isSaving: boolean;
}) {
  const [form, setForm] = useState({
    name: role?.name ?? "",
    description: role?.description ?? "",
    features: role?.features ?? [],
    level: String(role?.level ?? DEFAULT_LEVEL),
    can_edit_same_level: role?.can_edit_same_level ?? false,
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>(
    {},
  );
  const [formError, setFormError] = useState<Feedback | null>(null);
  const maxLevel = (currentUser.role?.level ?? DEFAULT_LEVEL) - 1;

  function updateField(field: string, value: string | boolean | string[]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: null }));
    setFormError(null);
  }

  function toggleFeature(name: string) {
    updateField(
      "features",
      form.features.includes(name)
        ? form.features.filter((feature) => feature !== name)
        : [...form.features, name],
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const errors: Record<string, string> = {};
    if (!form.name.trim()) {
      errors.name = "Informe o nome do perfil de acesso.";
    }
    if (!form.description.trim()) {
      errors.description = "Informe a descrição.";
    }
    const level = Number(form.level);
    if (!Number.isInteger(level) || level < DEFAULT_LEVEL || level > maxLevel) {
      errors.level = `Informe um número inteiro de ${DEFAULT_LEVEL} a ${maxLevel}.`;
    }
    setFieldErrors(errors);
    setFormError(null);

    const [firstInvalid] = Object.keys(errors);
    if (firstInvalid) {
      document.getElementById(`role-${firstInvalid}`)?.focus();
      return;
    }

    const requestError = await onSubmit({
      name: form.name.trim(),
      description: form.description.trim(),
      features: form.features,
      level,
      can_edit_same_level: form.can_edit_same_level,
    });
    if (requestError) {
      setFormError(feedbackFromError(requestError));
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <AccountField
        id="role-name"
        label="Nome do perfil de acesso"
        value={form.name}
        error={fieldErrors.name}
        onChange={(event) => updateField("name", event.target.value)}
        maxLength={50}
        disabled={isSaving}
        placeholder="Suporte"
      />
      <label className={shared.label} htmlFor="role-description">
        Descrição
      </label>
      <textarea
        className={`${shared.input} ${styles.description}`}
        id="role-description"
        value={form.description}
        onChange={(event) => updateField("description", event.target.value)}
        rows={3}
        disabled={isSaving}
        aria-invalid={Boolean(fieldErrors.description)}
        aria-describedby={
          fieldErrors.description ? "role-description-error" : undefined
        }
      />
      <FieldError id="role-description-error">
        {fieldErrors.description}
      </FieldError>

      <div className={styles.level}>
        <AccountField
          id="role-level"
          type="number"
          label="Nível"
          value={form.level}
          error={fieldErrors.level}
          onChange={(event) => updateField("level", event.target.value)}
          min={DEFAULT_LEVEL}
          max={maxLevel}
          step={1}
          disabled={isSaving}
          hint={`De ${DEFAULT_LEVEL} a ${maxLevel}. Quem tem este perfil de acesso só mexe em contas de nível menor. O Usuário é o ${DEFAULT_LEVEL} e o Administrador geral, o ${ADMIN_LEVEL}.`}
        />
      </div>
      <CheckboxField
        checked={form.can_edit_same_level}
        onChange={(event) =>
          updateField("can_edit_same_level", event.target.checked)
        }
        disabled={isSaving}
      >
        <strong>Editar contas do mesmo nível</strong>
        <small className={styles.sameLevelHint}>
          Permite alterar só o nome, o nome de usuário, a foto e a senha, e
          exige a feature “Administrar outros usuários”. No nível{" "}
          {DEFAULT_LEVEL}, isso inclui todos os usuários comuns.
        </small>
      </CheckboxField>

      <FeaturesPicker
        canGrant={(name) =>
          Boolean(role?.features?.includes(name)) ||
          findMissingFeatures(currentUser, [name]).length === 0
        }
        selected={form.features}
        onToggle={toggleFeature}
        onError={setFormError}
        description="Marque o que todo usuário com este perfil de acesso poderá fazer."
        defaultOpen
        disabled={isSaving}
      />

      {formError && (
        <div className={styles.feedback} role="alert">
          <StatusMessage
            type="inline-error"
            name={formError.name}
            action={formError.action}
          >
            {formError.message}
          </StatusMessage>
        </div>
      )}

      <div className={styles.formActions}>
        <Button type="submit" disabled={isSaving}>
          <Save />
          {isSaving ? "Salvando..." : "Salvar perfil de acesso"}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={isSaving}>
          <X />
          Cancelar
        </Button>
      </div>
    </form>
  );
}

export default RoleForm;

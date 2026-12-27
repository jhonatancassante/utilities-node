"use client";

import { useState } from "react";

import AccountField from "@/components/AccountField";
import Button from "@/components/Button";
import FeaturesPicker from "@/components/FeaturesPicker";
import FieldError from "@/components/FieldError";
import StatusMessage from "@/components/StatusMessage";
import { feedbackFromError } from "@/lib/client/feedback.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

// Formulário de cadastro e edição de perfis de acesso. `onSubmit` devolve o erro da
// requisição, quando houver.
function RoleForm({ role, onSubmit, onCancel, isSaving }) {
  const [form, setForm] = useState({
    name: role?.name ?? "",
    description: role?.description ?? "",
    features: role?.features ?? [],
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: null }));
    setFormError(null);
  }

  function toggleFeature(name) {
    updateField(
      "features",
      form.features.includes(name)
        ? form.features.filter((feature) => feature !== name)
        : [...form.features, name],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const errors = {};
    if (!form.name.trim()) {
      errors.name = "Informe o nome do perfil de acesso.";
    }
    if (!form.description.trim()) {
      errors.description = "Informe a descrição.";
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

      <FeaturesPicker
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
        <Button type="submit" icon="fa-save" disabled={isSaving}>
          {isSaving ? "Salvando..." : "Salvar perfil de acesso"}
        </Button>
        <Button
          type="button"
          variant="outline"
          icon="fa-times"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}

export default RoleForm;

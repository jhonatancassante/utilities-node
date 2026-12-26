import { useState } from "react";

import AccountField from "@/components/AccountField";
import Button from "@/components/Button";
import CheckboxField from "@/components/CheckboxField";
import FieldError from "@/components/FieldError";
import StatusMessage from "@/components/StatusMessage";
import { feedbackFromError } from "@/lib/client/feedback.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

// Formulário de cadastro e edição de features. `onSubmit` devolve o erro da
// requisição, quando houver.
function FeatureForm({ feature, onSubmit, onCancel, isSaving, title }) {
  const [form, setForm] = useState({
    name: feature?.name ?? "",
    label: feature?.label ?? "",
    group_name: feature?.group_name ?? "",
    description: feature?.description ?? "",
    is_self_removable: feature?.is_self_removable ?? true,
    is_privileged: feature?.is_privileged ?? false,
    is_protected: feature?.is_protected ?? false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: null }));
    setFormError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const errors = {};

    if (!form.name.trim()) {
      errors.name = "Informe o nome identificador.";
    } else if (form.name.trim().length > 50) {
      errors.name = "Utilize no máximo 50 caracteres.";
    } else if (
      !/^[a-z][a-z0-9_]*(?::[a-z][a-z0-9_]*)*$/.test(form.name.trim())
    ) {
      errors.name =
        "Use letras minúsculas, números, sublinhado e dois-pontos (ex.: read:user).";
    }

    if (!form.label.trim()) {
      errors.label = "Informe o título.";
    } else if (form.label.trim().length > 50) {
      errors.label = "Utilize no máximo 50 caracteres.";
    }

    if (!form.group_name.trim()) {
      errors.group_name = "Informe o grupo.";
    } else if (form.group_name.trim().length > 50) {
      errors.group_name = "Utilize no máximo 50 caracteres.";
    }

    if (!form.description.trim()) {
      errors.description = "Informe a descrição.";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setFormError(null);
      return;
    }

    setFormError(null);
    const requestError = await onSubmit({
      ...form,
      name: form.name.trim(),
      label: form.label.trim(),
      group_name: form.group_name.trim(),
      description: form.description.trim(),
    });

    if (requestError) {
      setFormError({
        ...feedbackFromError(requestError),
      });
    }
  }

  return (
    <section aria-label={title}>
      <div className={styles.heading}>
        <h2>{title}</h2>
        {feature && <span className={styles.featureId}>ID: {feature.id}</span>}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.formGrid}>
          <AccountField
            id="feature-name"
            label="Nome identificador"
            value={form.name}
            error={fieldErrors.name}
            onChange={(event) => updateField("name", event.target.value)}
            maxLength={50}
            disabled={isSaving}
            placeholder="read:report"
            hint="Use letras minúsculas, números, sublinhado e dois-pontos."
          />
          <AccountField
            id="feature-label"
            label="Título"
            value={form.label}
            error={fieldErrors.label}
            onChange={(event) => updateField("label", event.target.value)}
            maxLength={50}
            disabled={isSaving}
          />
          <AccountField
            id="feature-group"
            label="Grupo"
            value={form.group_name}
            error={fieldErrors.group_name}
            onChange={(event) => updateField("group_name", event.target.value)}
            maxLength={50}
            disabled={isSaving}
          />
          <div className={styles.descriptionField}>
            <label className={shared.label} htmlFor="feature-description">
              Descrição
            </label>
            <textarea
              className={shared.input}
              id="feature-description"
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              rows={3}
              disabled={isSaving}
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={
                fieldErrors.description
                  ? "feature-description-error"
                  : undefined
              }
            />
            <FieldError id="feature-description-error">
              {fieldErrors.description}
            </FieldError>
          </div>
        </div>

        <div className={styles.flags}>
          <CheckboxField
            variant="inline"
            checked={form.is_self_removable}
            onChange={(event) =>
              updateField("is_self_removable", event.target.checked)
            }
            disabled={isSaving}
          >
            Permite retirar de si mesmo
          </CheckboxField>
          <CheckboxField
            variant="inline"
            checked={form.is_privileged}
            onChange={(event) =>
              updateField("is_privileged", event.target.checked)
            }
            disabled={isSaving}
          >
            Feature privilegiada
          </CheckboxField>
          <CheckboxField
            variant="inline"
            checked={form.is_protected}
            onChange={(event) =>
              updateField("is_protected", event.target.checked)
            }
            disabled={isSaving}
          >
            Feature protegida
          </CheckboxField>
        </div>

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
            {isSaving ? "Salvando..." : "Salvar feature"}
          </Button>
          <Button
            type="button"
            variant="danger"
            icon="fa-times"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </section>
  );
}

export default FeatureForm;

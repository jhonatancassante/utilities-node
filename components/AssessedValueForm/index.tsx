"use client";

import { useState } from "react";
import Button from "@/components/Button";
import FieldError from "@/components/FieldError";
import type { AssessedValueItem } from "@/lib/client/api.ts";
import {
  BUILDING_LEVEL_LABELS,
  NUMERIC_FIELD_LABELS,
  OTHER_LABELS,
  SECTOR_FIELDS,
} from "@/lib/shared/assessed-value-fields.ts";
import { hasTwoDecimals, parseDecimal } from "@/lib/shared/decimal.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

const GROUPS: {
  title: string;
  fields: { name: string; label: string | undefined }[];
}[] = [
  {
    title: "Setores",
    fields: SECTOR_FIELDS.map((name) => ({
      name,
      label: NUMERIC_FIELD_LABELS[name],
    })),
  },
  ...Object.entries({
    residential: "Padrões residenciais",
    commercial: "Padrões comerciais",
    industrial: "Padrões industriais",
  }).map(([type, title]) => ({
    title,
    fields: Object.entries(BUILDING_LEVEL_LABELS).map(([level, label]) => ({
      name: `${type}_${level}`,
      label,
    })),
  })),
  {
    title: "Outros valores",
    fields: Object.entries(OTHER_LABELS).map(([name, label]) => ({
      name,
      label,
    })),
  },
];
const ALL_NUMERIC_FIELDS = GROUPS.flatMap((group) => group.fields);
const EMPTY_FORM = {
  year: new Date().getFullYear(),
  decree: "",
  ...Object.fromEntries(ALL_NUMERIC_FIELDS.map((field) => [field.name, ""])),
};

// Só o ano começa como número; os outros campos são sempre texto.
type AssessedValueFormValues = {
  year: string | number;
  decree: string;
  [field: string]: string | number;
};
export type AssessedValuePayload = Record<string, string | number | null>;

type AssessedValueFormProps = {
  initialValue?: AssessedValueItem | null;
  onSubmit: (payload: AssessedValuePayload) => void;
  onCancel: () => void;
  isSaving: boolean;
  isReadOnly: boolean;
  submitLabel: string;
};

// O navegador também indexa os campos pelo `id` e pelo `name`.
type NamedElements = HTMLFormControlsCollection & Record<string, HTMLElement>;

function AssessedValueForm({
  initialValue,
  onSubmit,
  onCancel,
  isSaving,
  isReadOnly,
  submitLabel,
}: AssessedValueFormProps) {
  const [form, setForm] = useState<AssessedValueFormValues>(() => ({
    ...EMPTY_FORM,
    ...Object.fromEntries(
      Object.entries(initialValue || {}).map(([key, value]) => [
        key,
        value === null || value === undefined
          ? ""
          : ALL_NUMERIC_FIELDS.some((field) => field.name === key)
            ? String(value).replace(".", ",")
            : String(value),
      ]),
    ),
  }));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function updateField(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const rest = { ...current };
      delete rest[name];
      return rest;
    });
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    const payload: AssessedValuePayload = {};
    const year = Number(form.year);

    if (!Number.isInteger(year) || year < 1 || year > 9999) {
      errors.year = "Informe um ano válido entre 1 e 9999.";
    }
    payload.year = year;
    payload.decree = form.decree.trim() || null;

    for (const field of ALL_NUMERIC_FIELDS) {
      const rawValue = (form[field.name] as string).trim();
      if (!rawValue) {
        payload[field.name] = null;
        continue;
      }
      const value = parseDecimal(rawValue);
      if (!hasTwoDecimals(value) || value < 0 || value > 9999999999.99) {
        errors[field.name] =
          "Use números não negativos com até duas casas decimais.";
        continue;
      }
      payload[field.name] = value;
    }

    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      (event.currentTarget.elements as NamedElements)[
        firstInvalid === "year" ? "assessed-year" : "assessed-" + firstInvalid
      ]?.focus();
      return;
    }

    onSubmit(payload);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.basicFields}>
        <div className={styles.field}>
          <label className={shared.label} htmlFor="assessed-year">
            Ano de referência *
          </label>
          <input
            className={`${shared.input} ${fieldErrors.year ? shared.inputInvalid : ""}`}
            id="assessed-year"
            type="number"
            min="1"
            max="9999"
            step="1"
            value={form.year}
            onChange={(event) => updateField("year", event.target.value)}
            required
            disabled={isSaving || isReadOnly}
            aria-invalid={Boolean(fieldErrors.year)}
            aria-describedby={
              fieldErrors.year ? "assessed-year-error" : undefined
            }
          />
          <FieldError id="assessed-year-error">{fieldErrors.year}</FieldError>
        </div>
        <div className={styles.field}>
          <label className={shared.label} htmlFor="assessed-decree">
            Decreto
          </label>
          <input
            className={shared.input}
            id="assessed-decree"
            type="text"
            maxLength={12}
            value={form.decree}
            onChange={(event) => updateField("decree", event.target.value)}
            disabled={isSaving || isReadOnly}
            placeholder="Número do decreto"
          />
        </div>
      </div>
      {GROUPS.map((group) => (
        <fieldset className={styles.group} key={group.title}>
          <legend>{group.title}</legend>
          <div className={styles.fieldsGrid}>
            {group.fields.map((field) => (
              <div className={styles.field} key={field.name}>
                <label
                  className={shared.label}
                  htmlFor={"assessed-" + field.name}
                >
                  {field.label}
                </label>
                <input
                  className={`${shared.input} ${fieldErrors[field.name] ? shared.inputInvalid : ""}`}
                  id={"assessed-" + field.name}
                  type="text"
                  inputMode="decimal"
                  value={form[field.name]}
                  onChange={(event) =>
                    updateField(field.name, event.target.value)
                  }
                  disabled={isSaving || isReadOnly}
                  placeholder="—"
                  aria-invalid={Boolean(fieldErrors[field.name])}
                  aria-describedby={
                    fieldErrors[field.name]
                      ? "assessed-" + field.name + "-error"
                      : undefined
                  }
                />
                <FieldError id={"assessed-" + field.name + "-error"}>
                  {fieldErrors[field.name]}
                </FieldError>
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <div className={styles.actions}>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancelar
        </Button>
        {!isReadOnly && (
          <Button type="submit" icon="fa-save" disabled={isSaving}>
            {isSaving ? "Salvando..." : submitLabel}
          </Button>
        )}
      </div>
    </form>
  );
}
export default AssessedValueForm;

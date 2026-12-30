"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Calculator, Save } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import ErrorAlert from "@/components/ErrorAlert";
import Form, { SubmitButton } from "@/components/Form";
import FormActions from "@/components/FormActions";
import FormCard from "@/components/FormCard";
import FormTextField from "@/components/FormTextField";
import { Button } from "@/components/ui/button";
import useAccessGate, {
  adminSectionCheck,
  featureCheck,
} from "@/hooks/use-access-gate.ts";
import useRecord from "@/hooks/use-record.ts";
import requestAPI, { type AssessedValueItem } from "@/lib/client/api.ts";
import { showError } from "@/lib/client/feedback.ts";
import {
  BUILDING_LEVEL_LABELS,
  BUILDING_LEVELS,
  NUMERIC_FIELD_LABELS,
  NUMERIC_FIELDS,
  OTHER_LABELS,
  SECTOR_FIELDS,
  type BuildingType,
} from "@/lib/shared/assessed-value-fields.ts";
import { hasTwoDecimals, parseDecimal } from "@/lib/shared/decimal.ts";

const LIST_PATH = "/admin/assessed-values";
const API_PATH = "/api/v1/admin/assessed-values";

const BUILDING_GROUPS: [BuildingType, string][] = [
  ["residential", "Padrões residenciais"],
  ["commercial", "Padrões comerciais"],
  ["industrial", "Padrões industriais"],
];
const GROUPS = [
  {
    title: "Setores",
    fields: SECTOR_FIELDS.map((name) => ({
      name: name as string,
      label: NUMERIC_FIELD_LABELS[name]!,
    })),
  },
  ...BUILDING_GROUPS.map(([type, title]) => ({
    title,
    fields: BUILDING_LEVELS.map((level) => ({
      name: `${type}_${level}`,
      label: BUILDING_LEVEL_LABELS[level],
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

const yearRules = {
  validate(value: string) {
    const year = Number(value);
    return (
      (Number.isInteger(year) && year >= 1 && year <= 9999) ||
      "Informe um ano válido entre 1 e 9999."
    );
  },
};
const valueRules = {
  validate(text: string) {
    const value = parseDecimal(text.trim());
    return (
      !text.trim() ||
      (hasTwoDecimals(value) && value >= 0 && value <= 9999999999.99) ||
      "Use números não negativos com até duas casas decimais."
    );
  },
};

type AssessedValueForm = Record<string, string>;

function toForm(record?: AssessedValueItem): AssessedValueForm {
  return {
    year: String(record?.year ?? new Date().getFullYear()),
    decree: record?.decree ?? "",
    ...Object.fromEntries(
      NUMERIC_FIELDS.map((name) => [
        name,
        String(record?.[name] ?? "").replace(".", ","),
      ]),
    ),
  };
}

function toPayload(values: AssessedValueForm) {
  return {
    year: Number(values.year),
    decree: values.decree!.trim() || null,
    ...Object.fromEntries(
      NUMERIC_FIELDS.map((name) => {
        const text = values[name]!.trim();
        return [name, text ? parseDecimal(text) : null];
      }),
    ),
  };
}

function AssessedValueEditor({ recordId }: { recordId?: string }) {
  const router = useRouter();
  const isEditing = Boolean(recordId);
  const access = useAccessGate({
    checks: [
      adminSectionCheck("assessed-values"),
      featureCheck(
        isEditing ? "read:assessed_value" : "create:assessed_value",
        LIST_PATH,
      ),
    ],
  });
  const form = useForm({ defaultValues: toForm() });
  const [isLeaving, startLeaving] = useTransition();

  const { record, isLoadingRecord } = useRecord<AssessedValueItem>({
    endpoint: API_PATH,
    recordId,
    enabled: access.state === "allowed",
    onLoad: (data) => form.reset(toForm(data)),
    onError: showError,
  });

  if (access.state !== "allowed" || isLoadingRecord) {
    return (
      <AccessFallback
        access={access}
        isBusy={isLoadingRecord && access.state === "allowed"}
        loadingMessage="Carregando dados..."
      />
    );
  }

  const canSave =
    !isEditing || access.user.features.includes("update:assessed_value");

  function goToList() {
    startLeaving(() => router.push(LIST_PATH));
  }

  async function handleSubmit(values: AssessedValueForm) {
    await requestAPI(
      isEditing ? `${API_PATH}/${encodeURIComponent(recordId!)}` : API_PATH,
      {
        method: isEditing ? "PATCH" : "POST",
        body: JSON.stringify(toPayload(values)),
      },
    );
    goToList();
  }

  return (
    <AdminShell
      hasCards
      back={{ href: LIST_PATH, label: "Voltar aos valores venais" }}
      icon={Calculator}
      title={
        !isEditing
          ? "Cadastrar valores venais"
          : canSave
            ? "Editar valores venais"
            : "Consultar valores venais"
      }
      intro={
        canSave
          ? "Informe o ano, o decreto e os valores correspondentes. Campos numéricos não preenchidos ficam em branco."
          : "Consulta dos valores cadastrados para este exercício."
      }
    >
      {isEditing && !record ? (
        <ErrorAlert>Não foi possível carregar o registro informado.</ErrorAlert>
      ) : (
        <Form form={form} onSubmit={handleSubmit}>
          <FormCard title="Exercício">
            <div className="col-span-6 max-sm:col-span-full">
              <FormTextField
                name="year"
                label="Ano de referência *"
                rules={yearRules}
                type="number"
                min="1"
                max="9999"
                step="1"
                required
                readOnly={!canSave}
              />
            </div>
            <div className="col-span-6 max-sm:col-span-full">
              <FormTextField
                name="decree"
                label="Decreto"
                placeholder="Número do decreto"
                maxLength={12}
                readOnly={!canSave}
              />
            </div>
          </FormCard>
          {GROUPS.map((group) => (
            <FormCard key={group.title} title={group.title}>
              {group.fields.map((field) => (
                <div
                  key={field.name}
                  className="col-span-3 max-md:col-span-4 max-sm:col-span-6"
                >
                  <FormTextField
                    name={field.name}
                    label={field.label}
                    rules={valueRules}
                    inputMode="decimal"
                    placeholder="—"
                    readOnly={!canSave}
                  />
                </div>
              ))}
            </FormCard>
          ))}
          <FormActions>
            <Button
              variant="outline"
              size="lg"
              onClick={goToList}
              disabled={form.formState.isSubmitting}
            >
              {canSave ? "Cancelar" : "Voltar"}
            </Button>
            {canSave && (
              <SubmitButton
                icon={Save}
                pendingLabel="Salvando..."
                disabled={isLeaving}
              >
                {isEditing ? "Salvar alterações" : "Cadastrar valores"}
              </SubmitButton>
            )}
          </FormActions>
        </Form>
      )}
    </AdminShell>
  );
}

export default AssessedValueEditor;

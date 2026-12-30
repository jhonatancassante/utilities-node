"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { House, Save } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import ErrorAlert from "@/components/ErrorAlert";
import Form, { SubmitButton } from "@/components/Form";
import FormActions from "@/components/FormActions";
import FormCard from "@/components/FormCard";
import FormTextField from "@/components/FormTextField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import useAccessGate, {
  adminSectionCheck,
  featureCheck,
} from "@/hooks/use-access-gate.ts";
import useRecord from "@/hooks/use-record.ts";
import requestAPI, { type RealEstatePropertyItem } from "@/lib/client/api.ts";
import { showError } from "@/lib/client/feedback.ts";
import {
  MASKS,
  parsePropertyField,
  SECTIONS,
  toPropertyForm,
  toPropertyPayload,
  type PropertyField,
  type PropertyForm,
} from "@/lib/client/real-estate-property-form.ts";

const LIST_PATH = "/admin/real-estate-properties";
const API_PATH = "/api/v1/admin/real-estate-properties";

const WIDTHS = {
  quarter: "col-span-3 max-md:col-span-6 max-xs:col-span-full",
  third: "col-span-4 max-md:col-span-6 max-xs:col-span-full",
  half: "col-span-6 max-md:col-span-full",
};

function getInputMode(type: PropertyField["type"]) {
  if (!type) {
    return "text";
  }
  return type === "decimal" ? "decimal" : "numeric";
}

function RealEstatePropertyEditor({ recordId }: { recordId?: string }) {
  const router = useRouter();
  const isEditing = Boolean(recordId);
  const access = useAccessGate({
    checks: [
      adminSectionCheck("real-estate-properties"),
      featureCheck(
        isEditing ? "read:real_estate_property" : "create:real_estate_property",
        LIST_PATH,
      ),
    ],
  });
  const form = useForm<PropertyForm>({ defaultValues: toPropertyForm() });
  const { isSubmitting } = form.formState;
  const [isLeaving, startLeaving] = useTransition();

  const { record, isLoadingRecord } = useRecord<RealEstatePropertyItem>({
    endpoint: API_PATH,
    recordId,
    enabled: access.state === "allowed",
    onLoad: (data) => form.reset(toPropertyForm(data)),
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
    !isEditing || access.user.features.includes("update:real_estate_property");

  function goToList() {
    startLeaving(() => router.push(LIST_PATH));
  }

  async function handleSubmit(values: PropertyForm) {
    await requestAPI(
      isEditing ? `${API_PATH}/${encodeURIComponent(recordId!)}` : API_PATH,
      {
        method: isEditing ? "PATCH" : "POST",
        body: JSON.stringify(toPropertyPayload(values)),
      },
    );
    goToList();
  }

  return (
    <AdminShell
      hasCards
      back={{ href: LIST_PATH, label: "Voltar aos imóveis" }}
      icon={House}
      title={
        !isEditing
          ? "Cadastrar imóvel"
          : canSave
            ? "Editar imóvel"
            : "Consultar imóvel"
      }
      intro={
        canSave
          ? "Preencha os dados do imóvel. Os campos estão organizados por identificação, localização, características e responsáveis."
          : "Consulta dos dados cadastrais deste imóvel."
      }
    >
      {isEditing && !record ? (
        <ErrorAlert>Não foi possível carregar o imóvel informado.</ErrorAlert>
      ) : (
        <Form form={form} onSubmit={handleSubmit}>
          {SECTIONS.map((section) => (
            <FormCard
              key={section.title}
              title={section.title}
              description={section.description}
            >
              {section.fields.map((field) => (
                <div key={field.name} className={WIDTHS[field.width]}>
                  <FormTextField
                    name={field.name}
                    label={field.label + (field.required ? " *" : "")}
                    rules={{
                      validate: (value: string) => {
                        const result = parsePropertyField(field, value);
                        return "error" in result ? result.error : true;
                      },
                    }}
                    format={field.type && MASKS[field.type]}
                    inputMode={getInputMode(field.type)}
                    maxLength={field.maxLength}
                    required={field.required}
                    readOnly={!canSave}
                  />
                </div>
              ))}
            </FormCard>
          ))}
          <Card>
            <CardContent>
              <Controller
                name="annual"
                control={form.control}
                render={({ field: { value, onChange } }) => (
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="property-updated">
                        Atualizado
                      </FieldLabel>
                      <FieldDescription>
                        Indica que este cadastro representa a situação atual do
                        imóvel.
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="property-updated"
                      checked={!value}
                      onCheckedChange={(checked) => onChange(!checked)}
                      readOnly={isSubmitting}
                      disabled={!canSave}
                    />
                  </Field>
                )}
              />
            </CardContent>
          </Card>
          <FormActions>
            <Button
              variant="outline"
              size="lg"
              onClick={goToList}
              disabled={isSubmitting}
            >
              {canSave ? "Cancelar" : "Voltar"}
            </Button>
            {canSave && (
              <SubmitButton
                icon={Save}
                pendingLabel="Salvando..."
                disabled={isLeaving}
              >
                {isEditing ? "Salvar alterações" : "Cadastrar imóvel"}
              </SubmitButton>
            )}
          </FormActions>
        </Form>
      )}
    </AdminShell>
  );
}

export default RealEstatePropertyEditor;

"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { IdCardLanyard, Save } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import ErrorAlert from "@/components/ErrorAlert";
import Form, { SubmitButton } from "@/components/Form";
import FormTextField from "@/components/FormTextField";
import { Button } from "@/components/ui/button";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import useRecord from "@/hooks/use-record.ts";
import requestAPI, { type PositionItem } from "@/lib/client/api.ts";
import { showError } from "@/lib/client/feedback.ts";

const NAME_MAX_LENGTH = 60;

function PositionEditor({ recordId }: { recordId?: string }) {
  const router = useRouter();
  const isEditing = Boolean(recordId);
  const access = useAccessGate({
    checks: [featureCheck(isEditing ? "read:position" : "create:position")],
  });
  const form = useForm({ defaultValues: { name: "" } });
  const name = useWatch({ control: form.control, name: "name" });
  const [isLeaving, startLeaving] = useTransition();

  const { record, isLoadingRecord } = useRecord<PositionItem>({
    endpoint: "/api/v1/admin/positions",
    recordId,
    enabled: access.state === "allowed",
    onLoad: (data) => form.reset({ name: data.name }),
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
    !isEditing || access.user.features.includes("update:position");

  function goToList() {
    startLeaving(() => router.push("/admin/positions"));
  }

  async function handleSubmit(values: { name: string }) {
    await requestAPI(
      isEditing
        ? `/api/v1/admin/positions/${encodeURIComponent(recordId!)}`
        : "/api/v1/admin/positions",
      {
        method: isEditing ? "PATCH" : "POST",
        body: JSON.stringify({ name: values.name.trim() }),
      },
    );
    goToList();
  }

  return (
    <AdminShell
      className="max-w-155"
      back={{ href: "/admin/positions", label: "Voltar aos cargos" }}
      icon={IdCardLanyard}
      title={
        !isEditing
          ? "Cadastrar cargo"
          : canSave
            ? "Editar cargo"
            : "Consultar cargo"
      }
      intro={
        isEditing
          ? "Consulte os dados do cargo ou altere seu nome."
          : `Informe o nome do novo cargo. O limite é de ${NAME_MAX_LENGTH} caracteres.`
      }
    >
      {isEditing && !record ? (
        <ErrorAlert>Não foi possível carregar o cargo informado.</ErrorAlert>
      ) : (
        <Form form={form} onSubmit={handleSubmit}>
          <FormTextField
            name="name"
            label="Nome do cargo *"
            description={`${name.length}/${NAME_MAX_LENGTH}`}
            rules={{
              validate: (value: string) =>
                (value.trim() !== "" &&
                  value.trim().length <= NAME_MAX_LENGTH) ||
                `Informe um nome de cargo com até ${NAME_MAX_LENGTH} caracteres.`,
            }}
            maxLength={NAME_MAX_LENGTH}
            autoComplete="off"
            required
            readOnly={!canSave}
          />
          <div className="flex justify-end gap-3 max-sm:flex-col-reverse">
            <Button
              variant="outline"
              size="lg"
              onClick={goToList}
              disabled={form.formState.isSubmitting}
            >
              Voltar
            </Button>
            {canSave && (
              <SubmitButton
                icon={Save}
                pendingLabel="Salvando..."
                disabled={isLeaving}
              >
                {isEditing ? "Salvar alterações" : "Cadastrar cargo"}
              </SubmitButton>
            )}
          </div>
        </Form>
      )}
    </AdminShell>
  );
}

export default PositionEditor;

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IdCardLanyard, Save } from "lucide-react";
import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import FieldError from "@/components/FieldError";
import StatusMessage from "@/components/StatusMessage";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import useRecord from "@/hooks/use-record.ts";
import requestAPI, { type PositionItem } from "@/lib/client/api.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

// O navegador também indexa os campos pelo `id` e pelo `name`.
type NamedElements = HTMLFormControlsCollection & Record<string, HTMLElement>;

function PositionEditor({ recordId }: { recordId?: string }) {
  const router = useRouter();
  const isEditing = Boolean(recordId);
  const requiredFeature = isEditing ? "read:position" : "create:position";
  const access = useAccessGate({
    checks: [featureCheck(requiredFeature)],
  });
  const { user } = access;
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [nameError, setNameError] = useState("");
  const canUpdate = user?.features?.includes("update:position");

  const { record, isLoadingRecord } = useRecord<PositionItem>({
    endpoint: "/api/v1/admin/positions",
    recordId,
    enabled: Boolean(user?.features?.includes("read:position")),
    onLoad: (data) => setName(data.name),
    onError: (requestError) => setFeedback(feedbackFromError(requestError)),
  });

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();

    setFeedback(null);

    if (!normalizedName || normalizedName.length > 60) {
      setNameError("Informe um nome de cargo com até 60 caracteres.");
      (event.currentTarget.elements as NamedElements)["position-name"]?.focus();
      return;
    }

    setNameError("");
    setIsSaving(true);

    try {
      await requestAPI(
        isEditing
          ? "/api/v1/admin/positions/" + encodeURIComponent(recordId!)
          : "/api/v1/admin/positions",
        {
          method: isEditing ? "PATCH" : "POST",
          body: JSON.stringify({ name: normalizedName }),
        },
      );
      router.push("/admin/positions");
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  const title = isEditing
    ? canUpdate
      ? "Editar cargo"
      : "Consultar cargo"
    : "Cadastrar cargo";

  if (access.state !== "allowed" || (isEditing && isLoadingRecord)) {
    return (
      <AccessFallback
        access={access}
        isBusy={isEditing && isLoadingRecord}
        loadingMessage="Carregando dados..."
      />
    );
  }

  return (
    <Layout>
      <main id="content" tabIndex={-1} className={shared.container}>
        <section className={shared.card + " " + styles.card}>
          <AdminBackButton href="/admin/positions" label="Voltar aos cargos" />
          <header className={styles.header}>
            <div className={shared.icon} aria-hidden="true">
              <IdCardLanyard />
            </div>
            <span className={shared.badge}>ADMINISTRAÇÃO</span>
            <h1>{title}</h1>
            <p>
              {isEditing
                ? "Consulte os dados do cargo ou altere seu nome."
                : "Informe o nome do novo cargo. O limite é de 60 caracteres."}
            </p>
          </header>

          {feedback && (
            <div className={styles.feedback}>
              <StatusMessage
                type="inline-error"
                name={feedback.name}
                action={feedback.action}
              >
                {feedback.message}
              </StatusMessage>
            </div>
          )}

          {isEditing && !record ? (
            <p className={styles.empty}>
              Não foi possível carregar o cargo informado.
            </p>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div>
                <label className={shared.label} htmlFor="position-name">
                  Nome do cargo *
                </label>
                <input
                  className={`${shared.input} ${nameError ? shared.inputInvalid : ""}`}
                  id="position-name"
                  type="text"
                  value={name}
                  maxLength={60}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError("");
                  }}
                  disabled={isSaving || (isEditing && !canUpdate)}
                  required
                  autoComplete="off"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={
                    nameError ? "position-name-error" : undefined
                  }
                />
                <FieldError id="position-name-error">{nameError}</FieldError>
                <span className={styles.counter}>{name.length}/60</span>
              </div>
              <div className={styles.actions}>
                <Button
                  variant="outline"
                  onClick={() => router.push("/admin/positions")}
                  disabled={isSaving}
                >
                  Voltar
                </Button>
                {(!isEditing || canUpdate) && (
                  <Button type="submit" disabled={isSaving}>
                    <Save />
                    {isSaving
                      ? "Salvando..."
                      : isEditing
                        ? "Salvar alterações"
                        : "Cadastrar cargo"}
                  </Button>
                )}
              </div>
            </form>
          )}
        </section>
      </main>
    </Layout>
  );
}

export default PositionEditor;

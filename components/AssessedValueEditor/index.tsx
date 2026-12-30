"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator } from "lucide-react";
import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import AssessedValueForm, {
  type AssessedValuePayload,
} from "@/components/AssessedValueForm";
import Layout from "@/components/Layout";
import StatusMessage from "@/components/StatusMessage";
import useAccessGate, {
  adminSectionCheck,
  featureCheck,
} from "@/hooks/use-access-gate.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import requestAPI, { type AssessedValueItem } from "@/lib/client/api.ts";
import { hasAdminSectionAccess } from "@/models/authorization.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

function AssessedValueEditor({ recordId }: { recordId?: string }) {
  const router = useRouter();
  const isEditing = Boolean(recordId);
  const requiredFeature = isEditing
    ? "read:assessed_value"
    : "create:assessed_value";
  const access = useAccessGate({
    checks: [
      adminSectionCheck("assessed-values"),
      featureCheck(requiredFeature, "/admin/assessed-values"),
    ],
  });
  const { user } = access;
  const [record, setRecord] = useState<AssessedValueItem | null>(null);
  const [isLoadingRecord, setIsLoadingRecord] = useState(Boolean(recordId));
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (!recordId || !user || !hasAdminSectionAccess(user, "assessed-values")) {
      return undefined;
    }
    let active = true;
    requestAPI<AssessedValueItem>(
      "/api/v1/admin/assessed-values/" + encodeURIComponent(recordId),
    )
      .then((data) => {
        if (active) {
          setRecord(data);
        }
      })
      .catch((requestError) => {
        if (active) {
          setFeedback(feedbackFromError(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingRecord(false);
        }
      });
    return () => {
      active = false;
    };
  }, [recordId, user]);

  async function handleSubmit(payload: AssessedValuePayload) {
    setIsSaving(true);
    setFeedback(null);
    try {
      await requestAPI(
        isEditing
          ? "/api/v1/admin/assessed-values/" + encodeURIComponent(recordId!)
          : "/api/v1/admin/assessed-values",
        { method: isEditing ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      router.push("/admin/assessed-values");
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  const canUpdate = user?.features?.includes("update:assessed_value");
  const isReadOnly = isEditing && !canUpdate;
  const title = isEditing
    ? canUpdate
      ? "Editar valores venais"
      : "Consultar valores venais"
    : "Cadastrar valores venais";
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
      <main
        id="content"
        tabIndex={-1}
        className={shared.container + " " + shared.containerUltraWide}
      >
        <section
          className={
            shared.card + " " + shared.cardUltraWide + " " + styles.card
          }
        >
          <AdminBackButton
            href="/admin/assessed-values"
            label="Voltar aos valores venais"
          />
          <header className={styles.header}>
            <div className={shared.icon} aria-hidden="true">
              <Calculator />
            </div>
            <span className={shared.badge}>ADMINISTRAÇÃO</span>
            <h1>{title}</h1>
            <p>
              {isReadOnly
                ? "Consulta dos valores cadastrados para este exercício."
                : "Informe o ano, o decreto e os valores correspondentes. Campos numéricos não preenchidos ficam em branco."}
            </p>
          </header>
          {feedback && (
            <StatusMessage
              type="inline-error"
              name={feedback.name}
              action={feedback.action}
            >
              {feedback.message}
            </StatusMessage>
          )}
          {isEditing && !record ? (
            <p>Não foi possível carregar o registro informado.</p>
          ) : (
            <AssessedValueForm
              initialValue={record}
              onSubmit={handleSubmit}
              onCancel={() => router.push("/admin/assessed-values")}
              isSaving={isSaving}
              isReadOnly={isReadOnly}
              submitLabel={
                isEditing ? "Salvar alterações" : "Cadastrar valores"
              }
            />
          )}
        </section>
      </main>
    </Layout>
  );
}
export default AssessedValueEditor;

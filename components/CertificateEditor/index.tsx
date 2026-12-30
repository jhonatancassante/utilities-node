"use client";

import { useEffect, useState } from "react";
import Switch from "@/components/Switch";
import { useRouter } from "next/navigation";
import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import Button from "@/components/Button";
import Layout from "@/components/Layout";
import StatusMessage from "@/components/StatusMessage";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import useUsageTracking from "@/hooks/use-usage-tracking.ts";
import {
  CALCULATION_FIELDS,
  EDITABLE_FIELDS,
  PROPERTY_FIELDS,
  toCertificatePayload,
  validateCertificateForm,
} from "@/lib/client/certificate-form.ts";
import { formatCertificateCurrency } from "@/lib/client/certificate-format.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import { formatDate } from "@/lib/client/format.ts";
import requestAPI, {
  type CertificateCalculation,
  type CertificateItem,
} from "@/lib/client/api.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

type CertificateForm = {
  applicant_name: string;
  purpose: string;
  protocol_number: string;
  protocol_year: string;
  physical_property_id: string;
  year: string;
  is_updated: boolean;
  owner_rg: string;
  observations: string;
  validity_days: string;
};

type CertificateFieldProps = React.ComponentProps<"input"> & {
  name: string;
  label: string;
  error?: string;
};

function CertificateField({
  name,
  className,
  label,
  error,
  ...props
}: CertificateFieldProps) {
  const errorId = `certificate-${name}-error`;
  return (
    <label className={className}>
      <span className={shared.label}>{label}</span>
      <input
        id={`certificate-${name}`}
        name={name}
        className={shared.input + (error ? " " + shared.inputInvalid : "")}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <span className={shared.errorText} id={errorId} role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

function CertificateEditor({
  recordId,
  viewOnly = false,
}: {
  recordId?: string;
  viewOnly?: boolean;
}) {
  const router = useRouter();
  const access = useAccessGate({
    checks: [
      featureCheck("read:certificate", "/tools"),
      {
        allowed: (currentUser) =>
          Boolean(recordId) ||
          currentUser.features?.includes("create:certificate"),
        redirectTo: "/tools/certificates",
      },
    ],
  });
  const { user } = access;
  useUsageTracking("tool", "certificates", {
    enabled: access.state === "allowed",
  });
  const isEditing = Boolean(recordId);
  const [record, setRecord] = useState<CertificateItem | null>(null);
  const [form, setForm] = useState<CertificateForm>({
    applicant_name: "",
    purpose: "",
    protocol_number: "",
    protocol_year: "",
    physical_property_id: "",
    year: String(new Date().getFullYear()),
    is_updated: true,
    owner_rg: "",
    observations: "",
    validity_days: "30",
  });
  const [calculation, setCalculation] = useState<
    CertificateCalculation | CertificateItem | null
  >(null);
  const [isLoadingRecord, setIsLoadingRecord] = useState(isEditing);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [savedRecord, setSavedRecord] = useState<CertificateItem | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastKey, setToastKey] = useState(0);

  const canUpdateOwn = user?.features?.includes("update:certificate");
  const canUpdateOthers = user?.features?.includes("update:certificate:others");
  const canEdit =
    canUpdateOthers || (canUpdateOwn && record?.user_id === user?.id);
  const isReadOnly = viewOnly || (isEditing && !canEdit);

  useEffect(() => {
    if (!recordId || !user) {
      return undefined;
    }
    let active = true;
    requestAPI<CertificateItem>(
      "/api/v1/certificates/" + encodeURIComponent(recordId),
    )
      .then((data) => {
        if (!active) {
          return;
        }
        setRecord(data);
        setForm({
          applicant_name: data.applicant_name ?? "",
          purpose: data.purpose ?? "",
          protocol_number:
            data.protocol_number == null ? "" : String(data.protocol_number),
          protocol_year:
            data.protocol_year == null ? "" : String(data.protocol_year),
          physical_property_id: String(data.physical_property_id ?? ""),
          year: String(data.year ?? ""),
          is_updated: data.is_updated ?? true,
          owner_rg: data.owner_rg ?? "",
          observations: data.observations ?? "",
          validity_days: String(data.validity_days ?? 30),
        });
        setCalculation(data);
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

  function focusElement(element: HTMLElement | null) {
    if (!element) {
      return;
    }
    element.scrollIntoView({ behavior: "smooth", block: "center" });
    element.focus({ preventScroll: true });
  }

  function focusField(fieldName: string) {
    focusElement(document.getElementById(`certificate-${fieldName}`));
  }

  function updateField(name: keyof CertificateForm, value: string | boolean) {
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const nextErrors = { ...current };
      delete nextErrors[name];
      return nextErrors;
    });
    if (CALCULATION_FIELDS.includes(name)) {
      setCalculation(null);
    }
  }

  // Durante o cálculo, os campos que entram na conta ficam travados: o resultado
  // que chega precisa ser o do que está na tela.
  function isFieldDisabled(name: string) {
    return (
      isReadOnly ||
      isSaving ||
      (isCalculating && CALCULATION_FIELDS.includes(name))
    );
  }

  function fieldProps(name: Exclude<keyof CertificateForm, "is_updated">) {
    return {
      name,
      value: form[name],
      error: fieldErrors[name],
      onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
        updateField(name, event.target.value),
      disabled: isFieldDisabled(name),
    };
  }

  function validateFields(fieldNames: string[]) {
    const nextErrors = validateCertificateForm(form, fieldNames);
    setFieldErrors(nextErrors);
    const firstInvalidField = fieldNames.find(
      (fieldName) => nextErrors[fieldName],
    );
    if (firstInvalidField) {
      focusField(firstInvalidField);
    }
    return Object.keys(nextErrors).length === 0;
  }

  async function handleCalculate(event: React.MouseEvent) {
    event.preventDefault();
    setFeedback(null);
    if (!validateFields(PROPERTY_FIELDS)) {
      return;
    }
    setIsCalculating(true);
    setCalculation(null);
    try {
      const result = await requestAPI<CertificateCalculation>(
        "/api/v1/certificates/calculate",
        {
          method: "POST",
          body: JSON.stringify(toCertificatePayload(form, CALCULATION_FIELDS)),
        },
      );
      setCalculation(result);
      setFeedback({
        type: "success",
        message: "Cálculo concluído. Confira os dados antes de gravar.",
      });
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsCalculating(false);
    }
  }

  // Devolve `false` quando o PDF não pôde ser gerado (o motivo vai para a tela).
  async function downloadPdf(
    certificate: CertificateItem,
    failure: Partial<Feedback> = {},
  ) {
    setIsGeneratingPdf(true);
    setFeedback(null);
    try {
      const { downloadCertificatePdf } =
        await import("@/lib/client/generate-certificate-pdf.ts");
      await downloadCertificatePdf([certificate]);
      return true;
    } catch (pdfError) {
      setFeedback({
        type: "error",
        name: (pdfError as Error).name,
        message:
          (pdfError as Error).message ||
          "Não foi possível gerar o PDF da certidão.",
        action: "Confira sua conexão e tente novamente.",
        ...failure,
      });
      return false;
    } finally {
      setIsGeneratingPdf(false);
    }
  }

  async function handleSave(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isReadOnly || savedRecord) {
      return;
    }
    setFeedback(null);
    const sentFields = isEditing
      ? EDITABLE_FIELDS
      : [...EDITABLE_FIELDS, ...CALCULATION_FIELDS];
    if (!validateFields(sentFields)) {
      return;
    }
    if (!calculation) {
      setToastMessage("Faça o cálculo e confira os valores antes de gravar.");
      focusElement(document.getElementById("calculate-certificate-button"));
      setToastKey((current) => current + 1);
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    try {
      const savedCertificate = await requestAPI<CertificateItem>(
        isEditing
          ? "/api/v1/certificates/" + encodeURIComponent(recordId!)
          : "/api/v1/certificates",
        {
          method: isEditing ? "PATCH" : "POST",
          body: JSON.stringify(toCertificatePayload(form, sentFields)),
        },
      );
      if (!isEditing) {
        setSavedRecord(savedCertificate);
        const downloaded = await downloadPdf(savedCertificate, {
          message:
            "A certidão foi gravada com sucesso, mas não foi possível gerar o PDF automaticamente.",
          action:
            "Use o botão Baixar PDF para tentar novamente ou acesse a listagem de certidões.",
        });
        if (!downloaded) {
          return;
        }
      }
      router.push("/tools/certificates");
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDownloadSavedPdf() {
    if (await downloadPdf(savedRecord!)) {
      router.push("/tools/certificates");
    }
  }

  async function handlePrint() {
    if (await downloadPdf(record!)) {
      setFeedback({
        type: "success",
        message: "PDF da certidão gerado e baixado com sucesso.",
      });
    }
  }

  const title = isEditing
    ? isReadOnly
      ? "Visualizar Certidão de Valor Venal"
      : "Editar Certidão de Valor Venal"
    : "Emitir Certidão de Valor Venal";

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
    <>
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
              href="/tools/certificates"
              label="Voltar às certidões"
            />
            <header className={styles.header}>
              <div className={shared.icon} aria-hidden="true">
                <i className="fas fa-file-alt"></i>
              </div>
              <h1>{title}</h1>
              <p>
                {isReadOnly
                  ? "Consulta dos dados da certidão."
                  : "Informe os dados do requerente e do imóvel. O cálculo é realizado no servidor e deve ser conferido antes da gravação."}
              </p>
            </header>
            {feedback && (
              <div className={styles.feedback}>
                <StatusMessage
                  type={
                    feedback.type === "success" ? "success" : "inline-error"
                  }
                  name={feedback.name}
                  action={feedback.action}
                >
                  {feedback.message}
                </StatusMessage>
              </div>
            )}
            {isEditing && !record ? (
              <p className={styles.empty}>
                Não foi possível carregar a certidão.
              </p>
            ) : (
              <form className={styles.form} onSubmit={handleSave} noValidate>
                <section className={styles.formSection}>
                  <div className={styles.sectionHeading}>
                    <h2>Identificação da certidão</h2>
                    <p>Dados do requerimento e do exercício solicitado.</p>
                  </div>
                  <div className={styles.grid}>
                    <CertificateField
                      {...fieldProps("applicant_name")}
                      className={styles.half}
                      label="Nome do requerente *"
                      maxLength={150}
                      required
                    />
                    <CertificateField
                      {...fieldProps("purpose")}
                      className={styles.half}
                      label="Finalidade *"
                      maxLength={50}
                      required
                    />
                    <CertificateField
                      {...fieldProps("protocol_number")}
                      className={styles.third}
                      label="Número do protocolo"
                      type="number"
                      min="1"
                      step="1"
                    />
                    <CertificateField
                      {...fieldProps("protocol_year")}
                      className={styles.third}
                      label="Ano do protocolo"
                      type="number"
                      min="1900"
                      max="9999"
                      step="1"
                    />
                    <CertificateField
                      {...fieldProps("physical_property_id")}
                      className={styles.third}
                      label="Código físico do imóvel *"
                      type="number"
                      min="1"
                      step="1"
                      required
                      disabled={isReadOnly || isSaving || isEditing}
                    />
                    <CertificateField
                      {...fieldProps("year")}
                      className={styles.third}
                      label="Exercício *"
                      type="number"
                      min="1"
                      max="9999"
                      step="1"
                      required
                      disabled={isReadOnly || isSaving || isEditing}
                    />
                    <CertificateField
                      {...fieldProps("owner_rg")}
                      className={styles.third}
                      label="RG do proprietário"
                      maxLength={20}
                      disabled={isReadOnly || isSaving || isEditing}
                    />
                  </div>
                </section>
                {isReadOnly && record && (
                  <section className={styles.formSection}>
                    <div className={styles.sectionHeading}>
                      <h2>Dados da emissão</h2>
                      <p>Informações registradas no momento da emissão.</p>
                    </div>
                    <div className={styles.summaryGrid}>
                      {/* Certidões antigas não registraram a base usada. */}
                      {record.is_updated != null && (
                        <div className={styles.summaryItem}>
                          <span>Tipo de cadastro</span>
                          <strong>
                            {record.is_updated ? "Atualizado" : "Anual"}
                          </strong>
                        </div>
                      )}
                      <div className={styles.summaryItem}>
                        <span>Data de emissão</span>
                        <strong>{formatDate(record.created_at)}</strong>
                      </div>
                    </div>
                  </section>
                )}
                {!isEditing && (
                  <section className={styles.options}>
                    <label className={styles.switchField}>
                      <span>
                        <strong>Cadastro atualizado</strong>
                        <small>
                          Desativado utiliza os dados do lançamento anual.
                        </small>
                      </span>
                      <Switch
                        checked={form.is_updated}
                        onChange={(event) =>
                          updateField("is_updated", event.target.checked)
                        }
                        disabled={isFieldDisabled("is_updated")}
                      />
                    </label>
                    <Button
                      id="calculate-certificate-button"
                      type="button"
                      onClick={handleCalculate}
                      disabled={isCalculating || isSaving}
                    >
                      {isCalculating ? "Calculando..." : "Calcular valores"}
                    </Button>
                  </section>
                )}
                {calculation && (
                  <section className={styles.formSection}>
                    <div className={styles.sectionHeading}>
                      <h2>Dados do imóvel e resultado do cálculo</h2>
                      <p>
                        Valores retornados pela API. Confira antes de emitir.
                      </p>
                    </div>
                    <div className={styles.summaryGrid}>
                      {[
                        ["Inscrição física", calculation.physical_registration],
                        ["Proprietário", calculation.owner_name],
                        ["Compromissário", calculation.promissory_buyer],
                        [
                          "Endereço",
                          [
                            calculation.property_street,
                            calculation.property_number,
                            calculation.property_neighborhood,
                          ]
                            .filter(Boolean)
                            .join(", "),
                        ],
                        ["Quadra", calculation.property_block],
                        ["Lote", calculation.property_lots],
                        ["Área do terreno", calculation.land_area + " m²"],
                        ["Área construída", calculation.built_area + " m²"],
                      ].map(([label, value]) => (
                        <div className={styles.summaryItem} key={label}>
                          <span>{label}</span>
                          <strong>{value || "—"}</strong>
                        </div>
                      ))}
                    </div>
                    <div className={styles.valueGrid}>
                      <div>
                        <span>Valor venal do terreno</span>
                        <strong>
                          {formatCertificateCurrency(calculation.land_value)}
                        </strong>
                      </div>
                      <div>
                        <span>Valor venal da edificação</span>
                        <strong>
                          {formatCertificateCurrency(
                            calculation.building_value,
                          )}
                        </strong>
                      </div>
                      <div>
                        <span>Valor venal total</span>
                        <strong>
                          {formatCertificateCurrency(calculation.total_value)}
                        </strong>
                      </div>
                    </div>
                  </section>
                )}
                <section className={styles.formSection}>
                  <div className={styles.sectionHeading}>
                    <h2>Informações complementares</h2>
                    <p>
                      Validade e observações que serão gravadas na certidão.
                    </p>
                  </div>
                  <div className={styles.grid}>
                    <CertificateField
                      {...fieldProps("validity_days")}
                      className={styles.third}
                      label="Validade (dias) *"
                      type="number"
                      min="1"
                      max="3650"
                      required
                      step="1"
                    />
                    <label className={styles.full}>
                      <span className={shared.label}>Observações</span>
                      <textarea
                        className={shared.input}
                        rows={3}
                        maxLength={150}
                        value={form.observations}
                        onChange={(event) =>
                          updateField("observations", event.target.value)
                        }
                        disabled={isReadOnly || isSaving}
                      />
                    </label>
                  </div>
                </section>
                <div className={styles.actions}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/tools/certificates")}
                    disabled={isSaving}
                  >
                    Voltar
                  </Button>
                  {isReadOnly && record && (
                    <Button
                      type="button"
                      icon="fa-print"
                      onClick={handlePrint}
                      disabled={isGeneratingPdf}
                    >
                      {isGeneratingPdf ? "Gerando PDF..." : "Baixar PDF"}
                    </Button>
                  )}
                  {savedRecord && (
                    <Button
                      type="button"
                      icon="fa-download"
                      onClick={handleDownloadSavedPdf}
                      disabled={isGeneratingPdf}
                    >
                      {isGeneratingPdf ? "Gerando PDF..." : "Baixar PDF"}
                    </Button>
                  )}
                  {!isReadOnly && !savedRecord && (
                    <Button type="submit" icon="fa-save" disabled={isSaving}>
                      {isSaving
                        ? "Gravando..."
                        : isEditing
                          ? "Salvar alterações"
                          : "Gravar certidão"}
                    </Button>
                  )}
                </div>
              </form>
            )}
          </section>
        </main>
      </Layout>
      {toastMessage && (
        <StatusMessage key={toastKey} type="error">
          {toastMessage}
        </StatusMessage>
      )}
    </>
  );
}

export default CertificateEditor;

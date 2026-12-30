"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { Calculator, Download, FileText, Printer, Save } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import BusyButton from "@/components/BusyButton";
import ErrorAlert from "@/components/ErrorAlert";
import Form, { SubmitButton } from "@/components/Form";
import FormActions from "@/components/FormActions";
import FormCard from "@/components/FormCard";
import FormTextField from "@/components/FormTextField";
import StatCard from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import useRecord from "@/hooks/use-record.ts";
import useUsageTracking from "@/hooks/use-usage-tracking.ts";
import requestAPI, {
  type CertificateCalculation,
  type CertificateItem,
} from "@/lib/client/api.ts";
import {
  CALCULATION_FIELDS,
  EDITABLE_FIELDS,
  PROPERTY_FIELDS,
  toCertificatePayload,
  validateCertificateForm,
  type CertificateFormValues,
} from "@/lib/client/certificate-form.ts";
import {
  formatCertificateArea,
  formatCertificateCurrency,
} from "@/lib/client/certificate-format.ts";
import { showError, showSuccess, showToast } from "@/lib/client/feedback.ts";
import { formatDate } from "@/lib/client/format.ts";

const LIST_PATH = "/tools/certificates";
const API_PATH = "/api/v1/certificates";

const HALF = "col-span-6 max-sm:col-span-full";
const THIRD = "col-span-4 max-md:col-span-6 max-sm:col-span-full";

function toForm(record?: CertificateItem) {
  return {
    applicant_name: record?.applicant_name ?? "",
    purpose: record?.purpose ?? "",
    protocol_number: String(record?.protocol_number ?? ""),
    protocol_year: String(record?.protocol_year ?? ""),
    physical_property_id: String(record?.physical_property_id ?? ""),
    year: String(record?.year ?? new Date().getFullYear()),
    is_updated: record?.is_updated ?? true,
    owner_rg: record?.owner_rg ?? "",
    observations: record?.observations ?? "",
    validity_days: String(record?.validity_days ?? 30),
  };
}

type CertificateForm = ReturnType<typeof toForm>;
type CertificateField = keyof CertificateForm;

// Função fixa: como `ref`, só roda quando o elemento aparece ou sai.
function focusOnMount(element: HTMLElement | null) {
  element?.focus();
}

function getRules(name: CertificateField) {
  return {
    validate: (value: string, form: CertificateFormValues) =>
      validateCertificateForm({ ...form, [name]: value }, [name])[name] ?? true,
  };
}

function SummaryList({ items }: { items: [label: string, value: unknown][] }) {
  return (
    <dl className="col-span-full grid grid-cols-2 gap-x-4 gap-y-5 max-sm:grid-cols-1">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="font-medium wrap-anywhere">{String(value || "—")}</dd>
        </div>
      ))}
    </dl>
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
  const isEditing = Boolean(recordId);
  const access = useAccessGate({
    checks: [
      featureCheck("read:certificate", "/tools"),
      {
        allowed: (user) =>
          isEditing || user.features.includes("create:certificate"),
        redirectTo: LIST_PATH,
      },
    ],
  });
  const isAllowed = access.state === "allowed";
  useUsageTracking("tool", "certificates", { enabled: isAllowed });

  const form = useForm<CertificateForm>({ defaultValues: toForm() });
  const { isSubmitting } = form.formState;
  const calculateRef = useRef<HTMLButtonElement>(null);
  const [calculation, setCalculation] = useState<
    CertificateCalculation | CertificateItem | null
  >(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  // A certidão recém-emitida: já não pode ser gravada de novo.
  const [savedRecord, setSavedRecord] = useState<CertificateItem | null>(null);
  const [pdfFailed, setPdfFailed] = useState(false);
  const [isLeaving, startLeaving] = useTransition();

  const { record, isLoadingRecord } = useRecord<CertificateItem>({
    endpoint: API_PATH,
    recordId,
    enabled: isAllowed,
    onLoad: (data) => {
      form.reset(toForm(data));
      setCalculation(data);
    },
    onError: showError,
  });

  if (access.state !== "allowed" || isLoadingRecord) {
    return (
      <AccessFallback
        access={access}
        isBusy={isLoadingRecord && isAllowed}
        loadingMessage="Carregando dados..."
      />
    );
  }

  const { id: userId, features } = access.user;
  const canEdit =
    features.includes("update:certificate:others") ||
    (features.includes("update:certificate") && record?.user_id === userId);
  const isReadOnly = viewOnly || (isEditing && !canEdit);

  function goToList() {
    startLeaving(() => router.push(LIST_PATH));
  }

  // Os campos que entram na conta: mudar um deles exige calcular de novo. Durante o
  // cálculo ficam travados, porque o resultado que chega precisa ser o do que está na
  // tela.
  function calculationProps(name: CertificateField) {
    return {
      name,
      rules: {
        ...getRules(name),
        onChange: () => {
          setCalculation(null);
          // Antes de gravar, o formulário não revê o erro que o cálculo mostrou.
          form.clearErrors(name);
        },
      },
      readOnly: isCalculating || isReadOnly,
      disabled: isEditing && !isReadOnly,
    };
  }

  async function handleCalculate() {
    if (
      !(await form.trigger(PROPERTY_FIELDS as CertificateField[], {
        shouldFocus: true,
      }))
    ) {
      return;
    }
    setIsCalculating(true);
    setCalculation(null);
    try {
      setCalculation(
        await requestAPI<CertificateCalculation>(`${API_PATH}/calculate`, {
          method: "POST",
          body: JSON.stringify(
            toCertificatePayload(form.getValues(), CALCULATION_FIELDS),
          ),
        }),
      );
      showSuccess("Cálculo concluído. Confira os dados antes de gravar.");
    } catch (error) {
      showError(error);
    } finally {
      setIsCalculating(false);
    }
  }

  // Devolve `false` quando o PDF não pôde ser gerado.
  async function downloadPdf(certificate: CertificateItem) {
    setIsGeneratingPdf(true);
    try {
      const { downloadCertificatePdf } =
        await import("@/lib/client/generate-certificate-pdf.ts");
      await downloadCertificatePdf([certificate]);
      return true;
    } catch {
      return false;
    } finally {
      setIsGeneratingPdf(false);
    }
  }

  async function handleSave(values: CertificateForm) {
    if (isReadOnly || savedRecord) {
      return;
    }
    if (!calculation) {
      showToast(
        "error",
        "Faça o cálculo e confira os valores antes de gravar.",
      );
      calculateRef.current?.focus();
      return;
    }
    if (isEditing) {
      await requestAPI(`${API_PATH}/${encodeURIComponent(recordId!)}`, {
        method: "PATCH",
        body: JSON.stringify(toCertificatePayload(values, EDITABLE_FIELDS)),
      });
      goToList();
      return;
    }
    const certificate = await requestAPI<CertificateItem>(API_PATH, {
      method: "POST",
      body: JSON.stringify(
        toCertificatePayload(values, [
          ...EDITABLE_FIELDS,
          ...CALCULATION_FIELDS,
        ]),
      ),
    });
    setSavedRecord(certificate);
    if (await downloadPdf(certificate)) {
      goToList();
    } else {
      setPdfFailed(true);
    }
  }

  async function handleDownload() {
    if (!(await downloadPdf((savedRecord ?? record)!))) {
      showToast(
        "error",
        "Não foi possível gerar o PDF da certidão.",
        "Confira sua conexão e tente novamente.",
      );
      return;
    }
    if (savedRecord) {
      goToList();
    } else {
      showSuccess("PDF da certidão gerado e baixado com sucesso.");
    }
  }

  return (
    <AdminShell
      hasCards
      back={{ href: LIST_PATH, label: "Voltar às certidões" }}
      icon={FileText}
      tag=""
      title={
        !isEditing
          ? "Emitir Certidão de Valor Venal"
          : isReadOnly
            ? "Visualizar Certidão de Valor Venal"
            : "Editar Certidão de Valor Venal"
      }
      intro={
        isReadOnly
          ? "Consulta dos dados da certidão."
          : "Informe os dados do requerente e do imóvel. O cálculo é realizado no servidor e deve ser conferido antes da gravação."
      }
    >
      {isEditing && !record ? (
        <ErrorAlert>Não foi possível carregar a certidão.</ErrorAlert>
      ) : (
        <Form form={form} onSubmit={handleSave}>
          <FormCard
            title="Identificação da certidão"
            description="Dados do requerimento e do exercício solicitado."
          >
            <div className={HALF}>
              <FormTextField
                name="applicant_name"
                label="Nome do requerente *"
                rules={getRules("applicant_name")}
                maxLength={150}
                required
                readOnly={isReadOnly}
              />
            </div>
            <div className={HALF}>
              <FormTextField
                name="purpose"
                label="Finalidade *"
                rules={getRules("purpose")}
                maxLength={50}
                required
                readOnly={isReadOnly}
              />
            </div>
            <div className={THIRD}>
              <FormTextField
                name="protocol_number"
                label="Número do protocolo"
                rules={{
                  ...getRules("protocol_number"),
                  deps: "protocol_year",
                }}
                type="number"
                min="1"
                step="1"
                readOnly={isReadOnly}
              />
            </div>
            <div className={THIRD}>
              <FormTextField
                name="protocol_year"
                label="Ano do protocolo"
                rules={{
                  ...getRules("protocol_year"),
                  deps: "protocol_number",
                }}
                type="number"
                min="1900"
                max="9999"
                step="1"
                readOnly={isReadOnly}
              />
            </div>
            <div className={THIRD}>
              <FormTextField
                {...calculationProps("physical_property_id")}
                label="Código físico do imóvel *"
                type="number"
                min="1"
                step="1"
                required
              />
            </div>
            <div className={THIRD}>
              <FormTextField
                {...calculationProps("year")}
                label="Exercício *"
                type="number"
                min="1"
                max="9999"
                step="1"
                required
              />
            </div>
            <div className={THIRD}>
              <FormTextField
                {...calculationProps("owner_rg")}
                label="RG do proprietário"
                maxLength={20}
              />
            </div>
          </FormCard>

          {isReadOnly && record && (
            <FormCard
              title="Dados da emissão"
              description="Informações registradas no momento da emissão."
            >
              <SummaryList
                items={[
                  // Certidões antigas não registraram a base usada.
                  ...(record.is_updated === null
                    ? []
                    : [
                        [
                          "Tipo de cadastro",
                          record.is_updated ? "Atualizado" : "Anual",
                        ] as [string, string],
                      ]),
                  ["Data de emissão", formatDate(record.created_at)],
                ]}
              />
            </FormCard>
          )}

          {!isEditing && (
            <Card>
              <CardContent className="flex-row items-center justify-between gap-5 max-sm:flex-col max-sm:items-stretch">
                <Controller
                  name="is_updated"
                  control={form.control}
                  render={({ field: { value, onChange } }) => (
                    <Field orientation="horizontal" className="sm:w-auto">
                      <FieldContent>
                        <FieldLabel htmlFor="certificate-updated">
                          Cadastro atualizado
                        </FieldLabel>
                        <FieldDescription>
                          Desativado utiliza os dados do lançamento anual.
                        </FieldDescription>
                      </FieldContent>
                      <Switch
                        id="certificate-updated"
                        checked={value}
                        onCheckedChange={(checked) => {
                          onChange(checked);
                          setCalculation(null);
                        }}
                        readOnly={isCalculating || isSubmitting}
                      />
                    </Field>
                  )}
                />
                <BusyButton
                  ref={calculateRef}
                  size="lg"
                  variant="secondary"
                  icon={Calculator}
                  isBusy={isCalculating}
                  busyLabel="Calculando..."
                  onClick={handleCalculate}
                  disabled={isSubmitting || Boolean(savedRecord)}
                >
                  Calcular valores
                </BusyButton>
              </CardContent>
            </Card>
          )}

          {calculation && (
            <>
              <FormCard
                title="Dados do imóvel e resultado do cálculo"
                description="Valores retornados pela API. Confira antes de emitir."
              >
                <SummaryList
                  items={[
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
                    [
                      "Área do terreno",
                      `${formatCertificateArea(calculation.land_area)} m²`,
                    ],
                    [
                      "Área construída",
                      `${formatCertificateArea(calculation.built_area)} m²`,
                    ],
                  ]}
                />
              </FormCard>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,--spacing(75)),1fr))] gap-5">
                <StatCard
                  label="Valor venal do terreno"
                  value={formatCertificateCurrency(calculation.land_value)}
                />
                <StatCard
                  label="Valor venal da edificação"
                  value={formatCertificateCurrency(calculation.building_value)}
                />
                <StatCard
                  label="Valor venal total"
                  value={formatCertificateCurrency(calculation.total_value)}
                />
              </div>
            </>
          )}

          <FormCard
            title="Informações complementares"
            description="Validade e observações que serão gravadas na certidão."
          >
            <div className={THIRD}>
              <FormTextField
                name="validity_days"
                label="Validade (dias) *"
                rules={getRules("validity_days")}
                type="number"
                min="1"
                max="3650"
                step="1"
                required
                readOnly={isReadOnly}
              />
            </div>
            <div className="col-span-full">
              <FormTextField
                name="observations"
                label="Observações"
                multiline
                maxLength={150}
                readOnly={isReadOnly}
              />
            </div>
          </FormCard>

          {pdfFailed && (
            <div ref={focusOnMount} tabIndex={-1}>
              <ErrorAlert action="Use o botão Baixar PDF para tentar novamente ou acesse a listagem de certidões.">
                A certidão foi gravada com sucesso, mas não foi possível gerar o
                PDF automaticamente.
              </ErrorAlert>
            </div>
          )}

          <FormActions>
            <Button
              variant="outline"
              size="lg"
              onClick={goToList}
              disabled={isSubmitting}
            >
              Voltar
            </Button>
            {isReadOnly || pdfFailed ? (
              <BusyButton
                size="lg"
                icon={isReadOnly ? Printer : Download}
                isBusy={isGeneratingPdf}
                busyLabel="Gerando PDF..."
                onClick={handleDownload}
              >
                Baixar PDF
              </BusyButton>
            ) : (
              <SubmitButton
                icon={Save}
                pendingLabel="Gravando..."
                disabled={isLeaving || Boolean(savedRecord)}
              >
                {isEditing ? "Salvar alterações" : "Gravar certidão"}
              </SubmitButton>
            )}
          </FormActions>
        </Form>
      )}
    </AdminShell>
  );
}

export default CertificateEditor;

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import DataTable from "@/components/DataTable";
import usePagedRecords from "@/hooks/use-paged-records.ts";
import useRowSelection from "@/hooks/use-row-selection.ts";
import Button from "@/components/Button";
import Layout from "@/components/Layout";
import StatusMessage from "@/components/StatusMessage";
import TableSection from "@/components/TableSection";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import useUsageTracking from "@/hooks/use-usage-tracking.ts";
import { feedbackFromError, type Feedback } from "@/lib/client/feedback.ts";
import { formatDate } from "@/lib/client/format.ts";
import requestAPI, {
  type CertificateItem,
  type RecordsPage,
} from "@/lib/client/api.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

function CertificatesPage() {
  const router = useRouter();
  const access = useAccessGate({
    checks: [featureCheck("read:certificate", "/tools")],
  });
  const { user } = access;
  useUsageTracking("tool", "certificates", {
    enabled: access.state === "allowed",
  });
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const selection = useRowSelection();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [dialog, setDialog] = useState<{
    ids: string[];
    message: string;
  } | null>(null);

  const canRead = user?.features?.includes("read:certificate");
  const canCreate = user?.features?.includes("create:certificate");
  const canUpdateOwn = user?.features?.includes("update:certificate");
  const canUpdateOthers = user?.features?.includes("update:certificate:others");
  const canDelete = user?.features?.includes("delete:certificate");

  const table = usePagedRecords<
    CertificateItem,
    RecordsPage<CertificateItem> & { years: number[] }
  >(
    "/api/v1/certificates",
    { search, year: yearFilter === "all" ? undefined : yearFilter },
    { enabled: Boolean(canRead) },
  );
  const { records, pagination, years = [] } = table;
  const shownFeedback =
    feedback ?? (table.error ? feedbackFromError(table.error) : null);

  // A seleção continua ao trocar de página: guarda as certidões já exibidas
  // para gerar o PDF de todas as marcadas.
  const seenRecords = useRef(new Map<string, CertificateItem>());
  useEffect(() => {
    records.forEach((record) => seenRecords.current.set(record.id, record));
  }, [records]);

  function handleDelete(ids: string[]) {
    if (!ids.length || !canDelete) {
      return;
    }
    setDialog({
      ids,
      message:
        "Excluir as certidões selecionadas (" +
        ids.length +
        ")? Essa ação não pode ser desfeita.",
    });
  }

  async function confirmDelete() {
    if (!dialog || !canDelete) {
      return;
    }
    const ids = dialog.ids;
    setDialog(null);
    setIsDeleting(true);
    setFeedback(null);
    try {
      if (ids.length === 1) {
        await requestAPI(
          "/api/v1/certificates/" + encodeURIComponent(ids[0]!),
          {
            method: "DELETE",
          },
        );
      } else {
        await requestAPI("/api/v1/certificates/bulk", {
          method: "DELETE",
          body: JSON.stringify({ ids }),
        });
      }
      selection.clear();
      await table.reload();
      setFeedback({
        type: "success",
        message: ids.length + " certidão(ões) excluída(s) com sucesso.",
      });
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsDeleting(false);
    }
  }

  async function handlePrint() {
    if (!selection.selectedIds.length || isGeneratingPdf) {
      return;
    }
    setIsGeneratingPdf(true);
    setFeedback(null);
    try {
      const selectedRecords = selection.selectedIds.map((id) =>
        seenRecords.current.get(id)!,
      );
      await (
        await import("@/lib/client/generate-certificate-pdf.ts")
      ).downloadCertificatePdf(selectedRecords);
      setFeedback({
        type: "success",
        message:
          selectedRecords.length === 1
            ? "PDF da certidão gerado e baixado com sucesso."
            : "PDF com " +
              selectedRecords.length +
              " certidões gerado e baixado com sucesso.",
      });
    } catch (requestError) {
      setFeedback({
        type: "error",
        message:
          (requestError as Error).message ||
          "Não foi possível gerar o PDF das certidões.",
        action:
          "Tente novamente. Se o problema persistir, atualize a página e tente novamente.",
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  }

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const columns = [
    { key: "protocol_number", label: "Protocolo" },
    { key: "protocol_year", label: "Ano protocolo" },
    { key: "applicant_name", label: "Requerente" },
    { key: "purpose", label: "Finalidade" },
    { key: "physical_property_id", label: "Código físico" },
    { key: "physical_registration", label: "Inscrição física" },
    { key: "year", label: "Exercício" },
    { key: "owner_name", label: "Proprietário" },
    { key: "promissory_buyer", label: "Compromissário" },
    { key: "owner_rg", label: "RG proprietário" },
    { key: "property_street", label: "Logradouro" },
    { key: "property_number", label: "Número" },
    { key: "property_neighborhood", label: "Bairro" },
    { key: "property_block", label: "Quadra" },
    { key: "property_lots", label: "Lote(s)" },
    { key: "property_complement", label: "Complemento" },
    {
      key: "land_area",
      label: "Área do terreno",
      render: (record: CertificateItem) =>
        Number(record.land_area).toLocaleString("pt-BR") + " m²",
    },
    {
      key: "built_area",
      label: "Área construída",
      render: (record: CertificateItem) =>
        Number(record.built_area).toLocaleString("pt-BR") + " m²",
    },
    ...(["land_value", "building_value", "total_value"] as const).map(
      (key) => ({
        key,
        label:
          key === "land_value"
            ? "Valor venal do terreno"
            : key === "building_value"
              ? "Valor venal da edificação"
              : "Valor venal total",
        render: (record: CertificateItem) =>
          Number(record[key]).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          }),
      }),
    ),
    { key: "observations", label: "Observações" },
    {
      key: "validity_days",
      label: "Validade",
      render: (record: CertificateItem) => record.validity_days + " dias",
    },
    {
      key: "created_at",
      label: "Emissão",
      render: (record: CertificateItem) => formatDate(record.created_at),
    },
  ];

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
            <AdminBackButton href="/tools" label="Voltar às ferramentas" />
            <header className={styles.header}>
              <div className={shared.icon} aria-hidden="true">
                <i className="fas fa-file-alt"></i>
              </div>
              <h1>Certidão de Valor Venal</h1>
              <p>
                Consulte as certidões emitidas e faça novas emissões com cálculo
                automático dos valores venais.
              </p>
            </header>
            {shownFeedback && (
              <div className={styles.feedback}>
                <StatusMessage
                  type={
                    shownFeedback.type === "success"
                      ? "success"
                      : "inline-error"
                  }
                  name={shownFeedback.name}
                  action={shownFeedback.action}
                >
                  {shownFeedback.message}
                </StatusMessage>
              </div>
            )}
            <div className={styles.toolbar}>
              <label className={styles.searchField}>
                <span className={shared.label}>Pesquisar certidões</span>
                <input
                  className={shared.input}
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    pagination.resetPage();
                  }}
                  placeholder="Protocolo, requerente, imóvel ou inscrição..."
                />
              </label>
              <label className={styles.yearField}>
                <span className={shared.label}>Exercício</span>
                <select
                  className={shared.input}
                  value={yearFilter}
                  onChange={(event) => {
                    setYearFilter(event.target.value);
                    pagination.resetPage();
                  }}
                >
                  <option value="all">Todos</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </label>
              {canCreate && (
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => router.push("/tools/certificates/new")}
                >
                  <i className="fas fa-plus" aria-hidden="true"></i>
                  Nova certidão
                </button>
              )}
            </div>
            <TableSection
              title="Certidões emitidas"
              countLabel={table.total + " certidão(ões)"}
              actions={
                <>
                  {canDelete && selection.selectedIds.length > 0 && (
                    <Button
                      type="button"
                      variant="danger"
                      icon="fa-trash"
                      onClick={() => handleDelete(selection.selectedIds)}
                      disabled={isDeleting}
                    >
                      {isDeleting
                        ? "Excluindo..."
                        : "Excluir selecionadas (" +
                          selection.selectedIds.length +
                          ")"}
                    </Button>
                  )}
                  {selection.selectedIds.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      icon="fa-print"
                      onClick={handlePrint}
                      disabled={isGeneratingPdf}
                    >
                      {isGeneratingPdf
                        ? "Gerando PDF..."
                        : "Baixar PDF (" + selection.selectedIds.length + ")"}
                    </Button>
                  )}
                </>
              }
            >
              <DataTable
                records={records}
                loading={table.isLoading}
                loadingMessage="Carregando certidões..."
                emptyMessage="Nenhuma certidão encontrada."
                columns={columns}
                sort={table.sort}
                pagination={pagination}
                caption="Certidões emitidas"
                selection={selection}
                getSelectionLabel={(record) =>
                  "Selecionar certidão " +
                  (record.protocol_number
                    ? record.protocol_number + "/" + record.protocol_year
                    : record.id)
                }
                onRowClick={(record) =>
                  router.push(
                    "/tools/certificates/" +
                      encodeURIComponent(record.id) +
                      "?mode=view",
                  )
                }
                renderActions={(record) => {
                  const canEdit =
                    canUpdateOthers ||
                    (canUpdateOwn && record.user_id === user!.id);
                  return (
                    <DataTable.RowAction
                      href={
                        "/tools/certificates/" +
                        encodeURIComponent(record.id) +
                        (canEdit ? "" : "?mode=view")
                      }
                      editable={canEdit}
                    />
                  );
                }}
              />
            </TableSection>
          </section>
        </main>
      </Layout>
      {dialog && (
        <StatusMessage
          type="confirmation"
          confirmLabel="Excluir"
          resetKey={"delete-certificates-" + dialog.ids.join(",")}
          onConfirm={confirmDelete}
          onCancel={() => setDialog(null)}
        >
          {dialog.message}
        </StatusMessage>
      )}
    </>
  );
}

export default CertificatesPage;

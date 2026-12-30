"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus, Printer } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import BusyButton from "@/components/BusyButton";
import DataTable from "@/components/DataTable";
import DeleteSelected from "@/components/DeleteSelected";
import FilterSelect from "@/components/FilterSelect";
import RowLink from "@/components/RowLink";
import SearchField from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";
import usePagedRecords from "@/hooks/use-paged-records.ts";
import useUsageTracking from "@/hooks/use-usage-tracking.ts";
import type { CertificateItem, RecordsPage } from "@/lib/client/api.ts";
import { formatCertificateCurrency } from "@/lib/client/certificate-format.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import { showSuccess, showToast } from "@/lib/client/feedback.ts";
import { formatDate } from "@/lib/client/format.ts";

const CERTIFICATES_PATH = "/tools/certificates";

const column = createColumns<CertificateItem>();

function formatArea(value: unknown) {
  return `${Number(value).toLocaleString("pt-BR")} m²`;
}

// "certidão 12/2026"; sem protocolo, o requerente e o imóvel.
function getName(record: CertificateItem) {
  return `certidão ${
    record.protocol_number && record.protocol_year
      ? `${record.protocol_number}/${record.protocol_year}`
      : `de ${record.applicant_name}, imóvel ${record.physical_property_id}`
  }`;
}

function getColumns(canEdit: (record: CertificateItem) => boolean) {
  return column.columns([
    column.accessor("protocol_number", { header: "Protocolo" }),
    column.accessor("protocol_year", { header: "Ano protocolo" }),
    column.accessor("applicant_name", { header: "Requerente" }),
    column.accessor("purpose", { header: "Finalidade" }),
    column.accessor("physical_property_id", { header: "Código físico" }),
    column.accessor("physical_registration", { header: "Inscrição física" }),
    column.accessor("year", { header: "Exercício" }),
    column.accessor("owner_name", { header: "Proprietário" }),
    column.accessor("promissory_buyer", { header: "Compromissário" }),
    column.accessor("owner_rg", { header: "RG proprietário" }),
    column.accessor("property_street", { header: "Logradouro" }),
    column.accessor("property_number", { header: "Número" }),
    column.accessor("property_neighborhood", { header: "Bairro" }),
    column.accessor("property_block", { header: "Quadra" }),
    column.accessor("property_lots", { header: "Lote(s)" }),
    column.accessor("property_complement", { header: "Complemento" }),
    column.accessor("land_area", {
      header: "Área do terreno",
      cell: ({ getValue }) => formatArea(getValue()),
    }),
    column.accessor("built_area", {
      header: "Área construída",
      cell: ({ getValue }) => formatArea(getValue()),
    }),
    column.accessor("land_value", {
      header: "Valor venal do terreno",
      cell: ({ getValue }) => formatCertificateCurrency(getValue()),
    }),
    column.accessor("building_value", {
      header: "Valor venal da edificação",
      cell: ({ getValue }) => formatCertificateCurrency(getValue()),
    }),
    column.accessor("total_value", {
      header: "Valor venal total",
      cell: ({ getValue }) => formatCertificateCurrency(getValue()),
    }),
    column.accessor("observations", { header: "Observações" }),
    column.accessor("validity_days", {
      header: "Validade",
      cell: ({ getValue }) => `${getValue()} dias`,
    }),
    column.accessor("created_at", {
      header: "Emissão",
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    column.display({
      id: "actions",
      cell: ({ row: { original: record } }) => (
        <div className="flex gap-1">
          <RowLink
            href={`${CERTIFICATES_PATH}/${record.id}?mode=view`}
            name={getName(record)}
          />
          {canEdit(record) && (
            <RowLink
              href={`${CERTIFICATES_PATH}/${record.id}`}
              name={getName(record)}
              editable
            />
          )}
        </div>
      ),
    }),
  ]);
}

function CertificatesPage() {
  const router = useRouter();
  const access = useAccessGate({
    checks: [featureCheck("read:certificate", "/tools")],
  });
  const { user } = access;
  const isAllowed = access.state === "allowed";
  useUsageTracking("tool", "certificates", { enabled: isAllowed });
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const table = usePagedRecords<
    CertificateItem,
    RecordsPage<CertificateItem> & { years: number[] }
  >("/api/v1/certificates", { search: "", year: "" }, { enabled: isAllowed });
  const { records, filters, setFilter } = table;

  // A seleção continua ao trocar de página: guarda as certidões já exibidas
  // para gerar o PDF de todas as marcadas.
  const seenRecords = useRef(new Map<string, CertificateItem>());
  useEffect(() => {
    records.forEach((record) => seenRecords.current.set(record.id, record));
  }, [records]);

  const columns = useMemo(
    () =>
      getColumns(
        (record) =>
          Boolean(user?.features.includes("update:certificate:others")) ||
          (Boolean(user?.features.includes("update:certificate")) &&
            record.user_id === user!.id),
      ),
    [user],
  );

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const { features } = access.user;

  async function handlePdf(ids: string[]) {
    setIsGeneratingPdf(true);
    try {
      const { downloadCertificatePdf } =
        await import("@/lib/client/generate-certificate-pdf.ts");
      await downloadCertificatePdf(
        ids.map((id) => seenRecords.current.get(id)!),
      );
      showSuccess(
        ids.length === 1
          ? "PDF da certidão gerado e baixado com sucesso."
          : `PDF com ${ids.length} certidões gerado e baixado com sucesso.`,
      );
    } catch {
      showToast(
        "error",
        "Não foi possível gerar o PDF das certidões.",
        "Tente novamente. Se o problema persistir, atualize a página e tente novamente.",
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  }

  return (
    <AdminShell
      back={{ href: "/tools", label: "Voltar às ferramentas" }}
      icon={FileText}
      tag=""
      title="Certidão de Valor Venal"
      intro="Consulte as certidões emitidas e faça novas emissões com cálculo automático dos valores venais."
    >
      <DataTable
        title="Certidões emitidas"
        columns={columns}
        server={table}
        emptyMessage="Nenhuma certidão encontrada."
        getRowLabel={getName}
        onRowClick={(record) =>
          router.push(`${CERTIFICATES_PATH}/${record.id}?mode=view`)
        }
        filters={
          <>
            <SearchField
              label="Pesquisar certidões"
              placeholder="Protocolo, requerente, imóvel ou inscrição"
              value={filters.search!}
              onChange={(value) => setFilter("search", value)}
            />
            <div className="w-40 shrink-0 max-md:w-full">
              <FilterSelect
                label="Exercício"
                options={[
                  { value: "", label: "Todos" },
                  ...(table.data?.years ?? []).map((year) => ({
                    value: String(year),
                    label: String(year),
                  })),
                ]}
                value={filters.year!}
                onChange={(value) => setFilter("year", value)}
              />
            </div>
            {features.includes("create:certificate") && (
              <Button
                className="self-end max-md:w-full"
                onClick={() => router.push(`${CERTIFICATES_PATH}/new`)}
              >
                <Plus />
                Nova certidão
              </Button>
            )}
          </>
        }
        renderSelection={(ids, clear, names) => (
          <>
            {features.includes("delete:certificate") && (
              <DeleteSelected
                ids={ids}
                names={names}
                endpoint="/api/v1/certificates/bulk"
                title="Excluir certidões?"
                selection="as certidões selecionadas"
                result="certidão(ões) excluída(s)"
                onDeleted={() => {
                  clear();
                  table.reload();
                }}
              />
            )}
            <BusyButton
              variant="outline"
              size="sm"
              icon={Printer}
              isBusy={isGeneratingPdf}
              busyLabel="Gerando PDF..."
              onClick={() => handlePdf(ids)}
            >
              Baixar PDF ({ids.length})
            </BusyButton>
          </>
        )}
      />
    </AdminShell>
  );
}

export default CertificatesPage;

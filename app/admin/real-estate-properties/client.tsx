"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import Switch from "@/components/Switch";
import { useRouter } from "next/navigation";
import { House, Plus, Trash2 } from "lucide-react";
import AccessFallback from "@/components/AccessFallback";
import AdminBackButton from "@/components/AdminBackButton";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/legacy/DataTable";
import usePagedRecords from "@/hooks/legacy/use-paged-records.ts";
import useRowSelection from "@/hooks/use-row-selection.ts";
import Layout from "@/components/Layout";
import RealEstatePropertyBulkModal from "@/components/RealEstatePropertyBulkModal";
import StatusMessage from "@/components/StatusMessage";
import TableSection from "@/components/legacy/TableSection";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import requestAPI, {
  type RealEstatePropertyItem,
  type RecordsPage,
} from "@/lib/client/api.ts";
import type { PropertyImportRecord } from "@/lib/client/real-estate-property-csv.ts";
import {
  importProperties,
  type ImportProgress,
} from "@/lib/client/real-estate-property-import.ts";
import { hasAdminSectionAccess } from "@/models/authorization.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

const TABLE_FIELDS: [string, string][] = [
  ["physical_property_id", "IdFisico"],
  ["physical_registration", "InscrFisico"],
  ["ctm", "Ctm"],
  ["ctm_count", "CtmCount"],
  ["grouping", "Englobamento"],
  ["property_block", "ImovelQuadra"],
  ["property_lots", "ImovelLotes"],
  ["land_area", "AreaTerreno"],
  ["built_area", "AreaEdificada"],
  ["property_neighborhood", "ImovelBairro"],
  ["owner_name", "Proprietario"],
  ["promissory_buyer", "Compromissario"],
  ["land_sector", "SetorTerreno"],
  ["property_street", "ImovelLogradouro"],
  ["property_number", "ImovelNumero"],
  ["property_complement", "ImovelComplemento"],
  ["construction_type", "TipoConstr"],
  ["ideal_fraction", "FracaoIdeal"],
  ["points", "Pontos"],
];

type PageDialog = { message: string } & (
  | {
      type: "bulk-import";
      resolve: (confirmed: boolean) => void;
      ids?: undefined;
    }
  | { type: "delete"; ids: string[]; resolve?: undefined }
);

function RealEstatePropertiesPage() {
  const router = useRouter();
  const access = useAccessGate({
    checks: [adminSectionCheck("real-estate-properties")],
  });
  const { user } = access;
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const selection = useRowSelection();
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState(
    String(new Date().getFullYear()),
  );
  const [updatedFilter, setUpdatedFilter] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [dialog, setDialog] = useState<PageDialog | null>(null);
  const canCreate = user?.features?.includes("create:real_estate_property");
  const canUpdate = user?.features?.includes("update:real_estate_property");
  const canDelete = user?.features?.includes("delete:real_estate_property");

  const table = usePagedRecords<
    RealEstatePropertyItem,
    RecordsPage<RealEstatePropertyItem> & { years: number[] }
  >(
    "/api/v1/admin/real-estate-properties",
    { search, year: yearFilter, annual: !updatedFilter },
    {
      enabled:
        Boolean(user) && hasAdminSectionAccess(user, "real-estate-properties"),
    },
  );
  const { pagination, years = [] } = table;
  const shownFeedback =
    feedback ?? (table.error ? feedbackFromError(table.error) : null);

  async function reloadRecords() {
    selection.clear();
    await table.reload();
  }

  async function handleBulkImport(
    records: PropertyImportRecord[],
    onProgress: (progress: ImportProgress) => void,
  ) {
    setIsSaving(true);
    setFeedback(null);
    try {
      const imported = await importProperties(records, {
        onProgress,
        confirmOverwrite: (message) =>
          new Promise((resolve) => {
            setDialog({
              type: "bulk-import",
              resolve,
              message: message + "\n\nDeseja continuar?",
            });
          }),
      });
      if (imported) {
        await reloadRecords();
        setFeedback({
          type: "success",
          message: records.length + " imóvel(is) importado(s) com sucesso.",
        });
      }
      return imported;
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(ids: string[]) {
    if (!ids.length) {
      return;
    }
    setDialog({
      type: "delete",
      ids,
      message:
        "Excluir os imóveis selecionados (" +
        ids.length +
        ")? Essa ação não pode ser desfeita.",
    });
  }

  async function confirmDialog() {
    const currentDialog = dialog;
    if (!currentDialog) {
      return;
    }
    setDialog(null);

    if (currentDialog.type === "bulk-import") {
      currentDialog.resolve(true);
      return;
    }

    const ids = currentDialog.ids;
    setIsDeleting(true);
    setFeedback(null);
    try {
      if (ids.length === 1) {
        await requestAPI(
          "/api/v1/admin/real-estate-properties/" + encodeURIComponent(ids[0]!),
          { method: "DELETE" },
        );
      } else {
        await requestAPI("/api/v1/admin/real-estate-properties/bulk", {
          method: "DELETE",
          body: JSON.stringify({ ids }),
        });
      }
      await reloadRecords();
      setFeedback({
        type: "success",
        message: ids.length + " imóvel(is) excluído(s) com sucesso.",
      });
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsDeleting(false);
    }
  }

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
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
            <AdminBackButton />
            <header className={styles.header}>
              <div className={shared.icon} aria-hidden="true">
                <House />
              </div>
              <span className={shared.badge}>ADMINISTRAÇÃO</span>
              <h1>Imóveis</h1>
              <p>
                Consulte, cadastre e mantenha os dados cadastrais dos imóveis
                utilizados na emissão das certidões de valor venal.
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
            {canCreate && (
              <RealEstatePropertyBulkModal
                isSaving={isSaving}
                onSubmit={handleBulkImport}
              />
            )}
            <div className={styles.toolbar}>
              <div className={styles.toolbarFilters}>
                <label className={styles.searchField}>
                  <span className={shared.label}>
                    Pesquisar por ID ou cadastro
                  </span>
                  <input
                    className={shared.input}
                    type="search"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      pagination.resetPage();
                    }}
                    placeholder="ID, inscrição física ou CTM..."
                  />
                </label>
                <label className={styles.filterField}>
                  <span className={shared.label}>Ano</span>
                  <select
                    className={shared.input}
                    value={yearFilter}
                    onChange={(event) => {
                      setYearFilter(event.target.value);
                      pagination.resetPage();
                    }}
                  >
                    {!years.includes(Number(yearFilter)) && (
                      <option value={yearFilter}>{yearFilter}</option>
                    )}
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.switchField}>
                  <span className={shared.label}>Atualizado</span>
                  <Switch
                    checked={updatedFilter}
                    onChange={(event) => {
                      setUpdatedFilter(event.target.checked);
                      pagination.resetPage();
                    }}
                  />
                </label>
              </div>
              {canCreate && (
                <div className={styles.toolbarActions}>
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() =>
                      router.push("/admin/real-estate-properties/new")
                    }
                  >
                    <Plus /> Novo imóvel
                  </button>
                </div>
              )}
            </div>
            <TableSection
              title="Imóveis cadastrados"
              countLabel={table.total + " registro(s)"}
              actions={
                canDelete &&
                selection.selectedIds.length > 0 && (
                  <Button
                    variant="destructive"
                    onClick={() => handleDelete(selection.selectedIds)}
                    disabled={isDeleting}
                  >
                    <Trash2 />
                    {isDeleting
                      ? "Excluindo..."
                      : "Excluir selecionados (" +
                        selection.selectedIds.length +
                        ")"}
                  </Button>
                )
              }
            >
              <DataTable
                records={table.records}
                loading={table.isLoading}
                loadingMessage="Carregando imóveis..."
                emptyMessage="Nenhum imóvel encontrado."
                columns={TABLE_FIELDS.map(([key, label]) => ({ key, label }))}
                sort={table.sort}
                pagination={pagination}
                caption="Cadastros de imóveis"
                selection={canDelete ? selection : null}
                getSelectionLabel={(record) =>
                  "Selecionar imóvel " + record.physical_registration
                }
                renderActions={(record) => (
                  <DataTable.RowAction
                    href={
                      "/admin/real-estate-properties/" +
                      encodeURIComponent(record.id)
                    }
                    editable={canUpdate}
                  />
                )}
              />
            </TableSection>
          </section>
        </main>
      </Layout>
      {dialog && (
        <ConfirmDialog
          open
          onOpenChange={() => {
            dialog.resolve?.(false);
            setDialog(null);
          }}
          title={
            dialog.type === "delete" ? "Excluir imóveis?" : "Importar imóveis?"
          }
          confirmLabel={dialog.type === "delete" ? "Excluir" : "Importar"}
          onConfirm={confirmDialog}
          destructive={dialog.type === "delete"}
        >
          {dialog.message}
        </ConfirmDialog>
      )}
    </>
  );
}

export default RealEstatePropertiesPage;

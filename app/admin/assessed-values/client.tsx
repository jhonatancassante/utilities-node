"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, Plus, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import AssessedValueImport from "@/components/AssessedValueImport";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/legacy/DataTable";
import usePagination from "@/hooks/use-pagination.ts";
import useRowSelection from "@/hooks/use-row-selection.ts";
import useSortableData from "@/hooks/use-sortable-data.ts";
import Layout from "@/components/Layout";
import StatusMessage from "@/components/StatusMessage";
import TableSection from "@/components/legacy/TableSection";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import requestAPI, { type AssessedValueItem } from "@/lib/client/api.ts";
import { ASSESSED_VALUE_COLUMNS } from "@/lib/client/assessed-value-columns.ts";
import { hasAdminSectionAccess } from "@/models/authorization.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

function AssessedValuesPage() {
  const access = useAccessGate({
    checks: [adminSectionCheck("assessed-values")],
  });
  const { user } = access;
  const [records, setRecords] = useState<AssessedValueItem[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    ids: string[];
    message: string;
  } | null>(null);
  const selection = useRowSelection();
  const clearSelection = selection.clear;
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const canCreate = user?.features?.includes("create:assessed_value");
  const canUpdate = user?.features?.includes("update:assessed_value");
  const canDelete = user?.features?.includes("delete:assessed_value");

  const loadRecords = useCallback(async () => {
    setIsLoadingRecords(true);
    try {
      const data = await requestAPI<AssessedValueItem[]>(
        "/api/v1/admin/assessed-values",
      );
      setRecords(data);
      clearSelection();
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsLoadingRecords(false);
    }
  }, [clearSelection]);

  useEffect(() => {
    if (user && hasAdminSectionAccess(user, "assessed-values")) {
      Promise.resolve().then(loadRecords);
    }
  }, [loadRecords, user]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) {
      return records;
    }
    return records.filter(
      (record) =>
        String(record.year).includes(term) ||
        String(record.decree || "")
          .toLowerCase()
          .includes(term),
    );
  }, [records, search]);
  const sort = useSortableData(filteredRecords);
  const pagination = usePagination(sort.sortedRecords);
  function handleDeleteSelected() {
    if (!selection.selectedIds.length) {
      return;
    }

    setDeleteDialog({
      ids: selection.selectedIds,
      message:
        "Excluir os valores venais selecionados (" +
        selection.selectedIds.length +
        ")? Essa ação não pode ser desfeita.",
    });
  }

  async function deleteSelected() {
    setDeleteDialog(null);

    setIsDeleting(true);
    setFeedback(null);
    try {
      await requestAPI("/api/v1/admin/assessed-values/bulk", {
        method: "DELETE",
        body: JSON.stringify({ ids: selection.selectedIds }),
      });
      const deletedCount = selection.selectedIds.length;
      await loadRecords();
      setFeedback({
        type: "success",
        message: deletedCount + " registro(s) excluído(s) com sucesso.",
      });
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    }
    setIsDeleting(false);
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
                <Calculator />
              </div>
              <span className={shared.badge}>ADMINISTRAÇÃO</span>
              <h1>Valores venais</h1>
              <p>
                Consulte e mantenha os valores venais de cada exercício, com
                suporte a cadastro individual e importação de planilhas CSV.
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
            {canCreate && (
              <AssessedValueImport
                onFeedback={setFeedback}
                onImported={loadRecords}
              />
            )}
            <div className={styles.toolbar}>
              <label className={styles.searchField}>
                <span className={shared.label}>
                  Pesquisar por ano ou decreto
                </span>
                <input
                  className={shared.input}
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    pagination.resetPage();
                  }}
                  placeholder="Ex.: 2026 ou 123/2026"
                />
              </label>
              {canCreate && (
                <Link
                  href="/admin/assessed-values/new"
                  className={styles.linkButton}
                >
                  <Plus /> Novo cadastro
                </Link>
              )}
            </div>
            <TableSection
              title="Registros cadastrados"
              countLabel={filteredRecords.length + " registro(s)"}
              actions={
                canDelete &&
                selection.selectedIds.length > 0 && (
                  <Button
                    variant="destructive"
                    onClick={handleDeleteSelected}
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
                records={pagination.visibleRecords}
                loading={isLoadingRecords}
                loadingMessage="Carregando registros..."
                emptyMessage="Nenhum registro encontrado."
                columns={ASSESSED_VALUE_COLUMNS}
                sort={sort}
                pagination={pagination}
                caption="Valores venais cadastrados"
                selection={canDelete ? selection : null}
                getSelectionLabel={(record) => "Selecionar ano " + record.year}
                renderActions={(record) => (
                  <DataTable.RowAction
                    href={"/admin/assessed-values/" + record.id}
                    editable={canUpdate}
                  />
                )}
              />
            </TableSection>
          </section>
        </main>
      </Layout>
      {deleteDialog && (
        <ConfirmDialog
          open
          onOpenChange={() => setDeleteDialog(null)}
          title="Excluir valores venais?"
          confirmLabel="Excluir"
          onConfirm={deleteSelected}
          destructive
        >
          {deleteDialog.message}
        </ConfirmDialog>
      )}
    </>
  );
}
export default AssessedValuesPage;

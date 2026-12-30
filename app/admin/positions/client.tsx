"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { IdCardLanyard, Plus, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import AdminBackButton from "@/components/AdminBackButton";
import DataTable from "@/components/legacy/DataTable";
import AccessFallback from "@/components/AccessFallback";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import StatusMessage from "@/components/StatusMessage";
import TableSection from "@/components/legacy/TableSection";
import usePagination from "@/hooks/use-pagination.ts";
import useRowSelection from "@/hooks/use-row-selection.ts";
import useSortableData from "@/hooks/use-sortable-data.ts";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import { formatDateTime } from "@/lib/client/format.ts";
import requestAPI, { type PositionItem } from "@/lib/client/api.ts";
import { hasAdminSectionAccess } from "@/models/authorization.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

function PositionsPage() {
  const access = useAccessGate({
    checks: [adminSectionCheck("positions")],
  });
  const { user } = access;
  const [records, setRecords] = useState<PositionItem[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const selection = useRowSelection();
  const clearSelection = selection.clear;
  const [deleteDialog, setDeleteDialog] = useState<{
    ids: string[];
    message: string;
  } | null>(null);
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const canCreate = user?.features?.includes("create:position");
  const canUpdate = user?.features?.includes("update:position");
  const canDelete = user?.features?.includes("delete:position");

  const loadRecords = useCallback(async () => {
    setIsLoadingRecords(true);
    try {
      const data = await requestAPI<PositionItem[]>("/api/v1/admin/positions");
      setRecords(data);
      clearSelection();
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsLoadingRecords(false);
    }
  }, [clearSelection]);

  useEffect(() => {
    if (user && hasAdminSectionAccess(user, "positions")) {
      Promise.resolve().then(loadRecords);
    }
  }, [loadRecords, user]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    if (!term) {
      return records;
    }
    return records.filter((record) =>
      record.name.toLocaleLowerCase("pt-BR").includes(term),
    );
  }, [records, search]);

  const sort = useSortableData(filteredRecords);
  const pagination = usePagination(sort.sortedRecords);

  function handleDeleteSelected() {
    if (!canDelete || !selection.selectedIds.length) {
      return;
    }

    setDeleteDialog({
      ids: selection.selectedIds,
      message:
        "Excluir os cargos selecionados (" +
        selection.selectedIds.length +
        ")? Essa ação não pode ser desfeita.",
    });
  }

  async function deleteSelected() {
    setDeleteDialog(null);

    setIsDeleting(true);
    setFeedback(null);
    try {
      await requestAPI("/api/v1/admin/positions/bulk", {
        method: "DELETE",
        body: JSON.stringify({ ids: selection.selectedIds }),
      });
      await loadRecords();
      setFeedback({
        type: "success",
        message:
          selection.selectedIds.length + " cargo(s) excluído(s) com sucesso.",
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
                <IdCardLanyard />
              </div>
              <span className={shared.badge}>ADMINISTRAÇÃO</span>
              <h1>Cargos</h1>
              <p>
                Consulte, cadastre, altere e exclua os cargos disponíveis para
                identificação funcional dos usuários.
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

            <div className={styles.toolbar}>
              <label className={styles.searchField}>
                <span className={shared.label}>Pesquisar cargo</span>
                <input
                  className={shared.input}
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    pagination.resetPage();
                  }}
                  placeholder="Digite o nome do cargo"
                />
              </label>
              {canCreate && (
                <Link href="/admin/positions/new" className={styles.linkButton}>
                  <Plus />
                  Novo cargo
                </Link>
              )}
            </div>

            <TableSection
              title="Cargos cadastrados"
              countLabel={filteredRecords.length + " cargo(s)"}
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
                loadingMessage="Carregando cargos..."
                emptyMessage="Nenhum cargo encontrado."
                columns={[
                  {
                    key: "name",
                    label: "Cargo",
                    render: (record) => <strong>{record.name}</strong>,
                  },
                  {
                    key: "updated_at",
                    label: "Última atualização",
                    render: (record) => formatDateTime(record.updated_at),
                  },
                ]}
                sort={sort}
                pagination={pagination}
                caption="Cargos cadastrados"
                selection={canDelete ? selection : null}
                getSelectionLabel={(record) =>
                  "Selecionar cargo " + record.name
                }
                renderActions={(record) => (
                  <DataTable.RowAction
                    href={"/admin/positions/" + record.id}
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
          title="Excluir cargos?"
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

export default PositionsPage;

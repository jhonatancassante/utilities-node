"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import requestAPI from "@/lib/client/api.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";

type DeleteSelectedProps = {
  ids: string[];
  // Rota que recebe `{ ids }` e exclui todos de uma vez.
  endpoint: string;
  title: string;
  // "os cargos selecionados" e "cargo(s) excluído(s)".
  selection: string;
  result: string;
  onDeleted: () => void;
};

// Botão do `renderSelection` de um `DataTable`: pergunta e exclui os marcados.
function DeleteSelected({
  ids,
  endpoint,
  title,
  selection,
  result,
  onDeleted,
}: DeleteSelectedProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await requestAPI(endpoint, {
        method: "DELETE",
        body: JSON.stringify({ ids }),
      });
      showSuccess(`${ids.length} ${result} com sucesso.`);
      onDeleted();
    } catch (error) {
      showError(error);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <BusyButton
        variant="destructive"
        size="sm"
        icon={Trash2}
        isBusy={isDeleting}
        busyLabel="Excluindo..."
        onClick={() => setIsAsking(true)}
      >
        Excluir ({ids.length})
      </BusyButton>
      <ConfirmDialog
        open={isAsking}
        onOpenChange={setIsAsking}
        title={title}
        confirmLabel="Excluir"
        onConfirm={handleDelete}
        destructive
      >
        Excluir {selection} ({ids.length})? Essa ação não pode ser desfeita.
      </ConfirmDialog>
    </>
  );
}

export default DeleteSelected;

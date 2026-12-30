"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import requestAPI, { type APIError } from "@/lib/client/api.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";

type DeleteSelectedProps = {
  ids: string[];
  // Os mesmos marcados, por extenso: podem estar em outra página ou pesquisa.
  names: string[];
  // Rota que recebe `{ ids }` e exclui todos de uma vez.
  endpoint: string;
  title: string;
  // "os cargos selecionados" e "cargo(s) excluído(s)".
  selection: string;
  result: string;
  // Desmarca e recarrega a lista. Também quando ela estava velha: alguém já tinha
  // excluído um dos marcados.
  onDeleted: () => void;
};

// Botão que pergunta e exclui os marcados: no `renderSelection` de um `DataTable` ou no
// topo de uma lista de cartões.
function DeleteSelected({
  ids,
  names,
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
      if ((error as APIError).statusCode === 404) {
        onDeleted();
      }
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
        <ul
          className="mt-3 max-h-45 list-disc overflow-y-auto pl-5 text-left"
          tabIndex={0}
          aria-label="Selecionados"
        >
          {names.map((name, index) => (
            <li key={index} className="first-letter:uppercase">
              {name}
            </li>
          ))}
        </ul>
      </ConfirmDialog>
    </>
  );
}

export default DeleteSelected;

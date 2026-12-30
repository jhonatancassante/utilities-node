"use client";

import { useRef, useState } from "react";
import { Combine, Trash2 } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import FileDropzone from "@/components/FileDropzone";
import FileList from "@/components/FileList";
import HelpToggle from "@/components/HelpToggle";
import SwitchField from "@/components/SwitchField";
import ToolActions from "@/components/ToolActions";
import { Button } from "@/components/ui/button";
import { addPdfFiles, downloadBlob } from "@/lib/client/files.ts";
import { mergePdfFiles, sortPdfFiles } from "@/features/pdf-merger/lib/pdf.ts";
import { showSuccess, showToast } from "@/lib/client/feedback.ts";

const DEFAULT_LABEL =
  "Clique ou arraste seus arquivos PDF aqui (múltiplos arquivos)";

function PdfMerger() {
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [addBlankPage, setAddBlankPage] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  function handleFiles(incoming: File[]) {
    const result = addPdfFiles(files, incoming);

    if (!result.ok) {
      showToast("error", result.error);
      return;
    }

    setFiles(result.files);

    if (result.files.length < 2) {
      showToast(
        "info",
        "Aviso: selecione pelo menos 2 arquivos PDF para unificar.",
      );
    }
  }

  function handleClear() {
    setFiles([]);
    setAddBlankPage(true);
    dropzoneRef.current?.focus();
  }

  async function handleMerge() {
    if (files.length < 2) {
      showToast("error", "Selecione pelo menos dois arquivos PDF!");
      return;
    }

    setIsProcessing(true);

    try {
      const result = await mergePdfFiles(files, addBlankPage);

      if (!result.ok) {
        showToast("error", result.error);
        return;
      }

      // O `pdf-lib` nunca devolve memória compartilhada, que o `Blob` não aceita.
      const blob = new Blob([result.bytes as Uint8Array<ArrayBuffer>], {
        type: "application/pdf",
      });
      downloadBlob(blob, result.filename);
      showSuccess(`PDF unificado gerado com sucesso: ${result.filename}`);
    } catch {
      showToast(
        "error",
        "Ocorreu um erro ao unificar os PDFs. Verifique os arquivos e tente novamente.",
      );
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> clique ou arraste seus arquivos PDF para
        enviar. Os arquivos serão ordenados alfabeticamente pelo nome. Por
        padrão, PDFs com número ímpar de páginas recebem uma página em branco ao
        final para manter a paridade. Você pode desativar essa opção antes de
        unificar. Tudo é processado no seu navegador: os arquivos não são
        enviados a nenhum servidor.
      </HelpToggle>

      <FileDropzone
        ref={dropzoneRef}
        label={DEFAULT_LABEL}
        ariaLabel="Clique ou arraste seus arquivos PDF para enviar, múltiplos arquivos permitidos"
        accept=".pdf,application/pdf"
        multiple
        onFiles={handleFiles}
      />

      <FileList files={sortPdfFiles(files)} />

      {files.length >= 2 && (
        <div className="mx-auto mt-6 w-fit">
          <SwitchField
            label="Colocar página em branco?"
            checked={addBlankPage}
            onChange={setAddBlankPage}
            disabled={isProcessing}
          />
        </div>
      )}

      {files.length > 0 && (
        <ToolActions>
          {files.length >= 2 && (
            <BusyButton
              onClick={handleMerge}
              icon={Combine}
              isBusy={isProcessing}
              busyLabel="Unificando..."
            >
              Unificar e Baixar PDF
            </BusyButton>
          )}
          <Button
            variant="destructive"
            onClick={handleClear}
            disabled={isProcessing}
          >
            <Trash2 />
            Limpar
          </Button>
        </ToolActions>
      )}
    </div>
  );
}

export default PdfMerger;

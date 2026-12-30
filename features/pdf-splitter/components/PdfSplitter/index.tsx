"use client";

import { useRef, useState } from "react";
import { Download, Trash2 } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import FileDropzone from "@/components/FileDropzone";
import FileList from "@/components/FileList";
import HelpToggle from "@/components/HelpToggle";
import ToolActions from "@/components/ToolActions";
import WarningList from "@/components/WarningList";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { addPdfFiles, downloadBlob } from "@/lib/client/files.ts";
import {
  splitPdfFiles,
  validateRange,
} from "@/features/pdf-splitter/lib/pdf.ts";
import { showSuccess, showToast } from "@/lib/client/feedback.ts";

const DEFAULT_LABEL =
  "Clique ou arraste seus arquivos PDF aqui (permite múltiplos)";

function PdfSplitter() {
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [pageInit, setPageInit] = useState("1");
  const [pageCount, setPageCount] = useState("4");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  function handleFiles(incoming: File[]) {
    const result = addPdfFiles(files, incoming);

    if (!result.ok) {
      showToast("error", result.error);
      return;
    }

    setFiles(result.files);
  }

  function handleClear() {
    setFiles([]);
    setWarnings([]);
    dropzoneRef.current?.focus();
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (files.length === 0) {
      showToast("error", "Selecione pelo menos um arquivo PDF!");
      return;
    }

    const range = validateRange({ pageInit, pageCount });
    if (!range.ok) {
      showToast("error", range.error);
      return;
    }

    setIsProcessing(true);
    setWarnings([]);

    try {
      const result = await splitPdfFiles(files, range.value);

      if (!result.ok) {
        showToast("error", result.error);
        return;
      }

      downloadBlob(result.blob, result.filename);
      setWarnings(result.warnings);
      showSuccess("Download iniciado!");
    } catch {
      showToast("error", "Erro ao processar os arquivos. Tente novamente.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> clique ou arraste seus arquivos PDF para
        enviar (vários arquivos são permitidos). Em seguida, defina a página
        inicial e o número de páginas que deseja extrair de cada PDF. O
        resultado será um arquivo PDF (se você enviar apenas um arquivo) ou um
        ZIP (se enviar vários) contendo os PDFs extraídos. Se um arquivo tiver
        menos páginas que o pedido, serão extraídas as páginas da inicial até a
        última, e ele aparecerá em um aviso; se não chegar à página inicial, ele
        será ignorado. Tudo é processado no seu navegador: os arquivos não são
        enviados a nenhum servidor.
      </HelpToggle>

      <form onSubmit={handleSubmit} noValidate>
        <FileDropzone
          ref={dropzoneRef}
          label={DEFAULT_LABEL}
          ariaLabel="Clique ou arraste seus arquivos PDF para enviar, múltiplos arquivos permitidos"
          accept=".pdf,application/pdf"
          multiple
          onFiles={handleFiles}
        />
        <FileList files={files} />

        <div className="mt-6 grid grid-cols-2 items-end gap-4">
          <Field>
            <FieldLabel htmlFor="pdf-page-init">Página inicial:</FieldLabel>
            <Input
              id="pdf-page-init"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={pageInit}
              onChange={(event) => setPageInit(event.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="pdf-page-count">Número de páginas:</FieldLabel>
            <Input
              id="pdf-page-count"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={pageCount}
              onChange={(event) => setPageCount(event.target.value)}
            />
          </Field>
        </div>

        {files.length > 0 && (
          <ToolActions>
            <BusyButton
              type="submit"
              icon={Download}
              isBusy={isProcessing}
              busyLabel="Processando..."
            >
              Baixar PDFs
            </BusyButton>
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
      </form>

      <div className="mt-5 empty:hidden">
        <WarningList
          title={
            warnings.length === 1
              ? "1 arquivo tem menos páginas que o intervalo pedido:"
              : `${warnings.length} arquivos têm menos páginas que o intervalo pedido:`
          }
          items={warnings}
        />
      </div>
    </div>
  );
}

export default PdfSplitter;

"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { Download, LoaderCircle, Trash2 } from "lucide-react";

import ErrorAlert from "@/components/ErrorAlert";
import FileDropzone from "@/components/FileDropzone";
import FileList from "@/components/FileList";
import HelpToggle from "@/components/HelpToggle";
import TextOutput from "@/components/TextOutput";
import ToolActions from "@/components/ToolActions";
import { Button } from "@/components/ui/button";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { downloadBlob, formatFileSize } from "@/lib/client/files.ts";
import {
  convertFile,
  describeApiError,
  fetchQuota,
  fetchServiceInfo,
  findUnusedTicket,
  formatResetDate,
  getMarkdownFilename,
  getQuotaUsagePercent,
  getServiceUrl,
  requestUploadTicket,
  type ConvertedFile,
  type ServiceInfo,
  type UploadTicket,
} from "@/features/markitdown/lib/markitdown-client.ts";
import type { MarkdownQuotaItem } from "@/lib/client/api.ts";

// O que as chamadas ao site e ao serviço de conversão lançam.
type ConversionError = Error & { action?: string; ticketUnused?: boolean };
type FileTicket = UploadTicket & { filename: string };

const DEFAULT_LABEL = "Clique ou arraste o arquivo aqui";
const LARGE_FILE_BYTES = 20 * 1024 * 1024;

function hasExtension(filename: string, extensions: string[]) {
  const lower = filename.toLowerCase();

  return extensions.some((extension) => lower.endsWith(extension));
}

function QuotaSummary({ quota }: { quota: MarkdownQuotaItem }) {
  const percent = getQuotaUsagePercent(quota);

  return (
    <section
      className="mb-6 grid gap-2 rounded-lg border p-4"
      aria-label="Cota do conversor"
    >
      <Progress
        value={percent}
        className={cn(
          "gap-2",
          percent >= 90 && "**:data-[slot=progress-indicator]:bg-warning",
        )}
        aria-valuetext={`${percent}% usado`}
      >
        <ProgressLabel>Cota deste mês</ProgressLabel>
        <span className="ml-auto text-sm text-muted-foreground tabular-nums">
          {percent}%
        </span>
      </Progress>
      <p className="text-sm text-muted-foreground">
        {formatFileSize(quota.used_bytes)} de{" "}
        {formatFileSize(quota.limit_bytes)} usados em {quota.files_count}{" "}
        {quota.files_count === 1 ? "arquivo" : "arquivos"}. Renova em{" "}
        {formatResetDate(quota.resets_at)}.
      </p>
    </section>
  );
}

function MarkItDown() {
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const baseUrl = getServiceUrl();
  const [info, setInfo] = useState<
    (Partial<ServiceInfo> & { unavailable?: boolean }) | null
  >(null);
  const [quota, setQuota] = useState<MarkdownQuotaItem | null>(null);
  const [quotaError, setQuotaError] = useState("");
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState<ConvertedFile | null>(null);
  const [error, setError] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  const unusedTicketRef = useRef<FileTicket | null>(null);

  useEffect(() => {
    if (!baseUrl) {
      return undefined;
    }

    const controller = new AbortController();

    fetchServiceInfo({ baseUrl, signal: controller.signal })
      .then(setInfo)
      .catch((reason) => {
        if (reason?.name !== "AbortError") {
          setInfo({ unavailable: true });
        }
      });

    return () => controller.abort();
  }, [baseUrl]);

  // A cota é consultada a cada visita: o servidor já a considera renovada no
  // dia 1º de cada mês, sem nenhuma ação do usuário.
  useEffect(() => {
    const controller = new AbortController();

    fetchQuota({ signal: controller.signal })
      .then(setQuota)
      .catch((reason) => {
        if (reason?.name !== "AbortError") {
          setQuotaError(describeApiError(reason));
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => () => requestRef.current?.abort(), []);

  const isConfigured = Boolean(baseUrl);
  const isUnavailable = isConfigured && info?.unavailable;
  const isQuotaExhausted = quota ? !quota.is_available : false;
  const extensions = quota?.extensions || [];
  const isConverting = status === "converting";
  const canUpload =
    isConfigured && !isUnavailable && quota && !isQuotaExhausted;

  async function runConversion(file: File) {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    setStatus("converting");
    setError("");
    setResult(null);
    let issuedTicket: FileTicket | null = null;

    try {
      let ticket = findUnusedTicket(unusedTicketRef.current, file);
      unusedTicketRef.current = null;

      if (!ticket) {
        const upload = await requestUploadTicket({
          filename: file.name,
          size: file.size,
          signal: controller.signal,
        });

        setQuota(upload.quota);
        ticket = { ...upload, filename: file.name };
      }

      issuedTicket = ticket;

      const response = await convertFile({
        baseUrl,
        file,
        ticket: ticket.ticket,
        signal: controller.signal,
      });

      setResult(response);
      setStatus("done");
    } catch (reason) {
      if ((reason as ConversionError)?.name === "AbortError") {
        return;
      }

      if ((reason as ConversionError).ticketUnused) {
        unusedTicketRef.current = issuedTicket;
      }

      setError(
        describeApiError(reason as ConversionError) ||
          (reason as ConversionError).message,
      );
      setStatus("error");

      // A cota pode ter mudado (ex.: acabou entre uma visita e outra).
      fetchQuota().then(setQuota, () => {});
    }
  }

  function handleFiles(files: File[]) {
    const file = files[0];

    if (!file) {
      return;
    }

    if (extensions.length && !hasExtension(file.name, extensions)) {
      setError(
        "Este tipo de arquivo não é suportado. Envie PDF, Word, Excel, PowerPoint, HTML, CSV, JSON, XML, EPUB, TXT ou ZIP.",
      );
      return;
    }

    if (quota && file.size > quota.max_file_bytes) {
      setError(
        `O arquivo tem ${formatFileSize(file.size)} e o limite é de ${formatFileSize(quota.max_file_bytes)} por arquivo.`,
      );
      return;
    }

    if (quota && file.size > quota.available_file_bytes) {
      setError(
        `O arquivo tem ${formatFileSize(file.size)}, mas restam apenas ${formatFileSize(quota.available_file_bytes)} da cota deste mês (renova em ${formatResetDate(quota.resets_at)}).`,
      );
      return;
    }

    setCurrentFile(file);
    setError("");
    runConversion(file);
  }

  function handleDownload() {
    const blob = new Blob([result!.markdown], {
      type: "text/markdown;charset=utf-8",
    });

    downloadBlob(blob, getMarkdownFilename(result!.filename));
  }

  function handleClear() {
    requestRef.current?.abort();
    setCurrentFile(null);
    setResult(null);
    setError("");
    setStatus("idle");
    dropzoneRef.current?.focus();
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> envie um arquivo de texto, documento ou
        planilha (PDF, Word, Excel, PowerPoint, HTML, CSV, JSON, XML, EPUB,
        e-mails do Outlook, TXT ou ZIP, de até 100 MB) e receba o conteúdo em
        Markdown, pronto para copiar ou baixar. O conversor é restrito a
        usuários autorizados e tem uma cota mensal compartilhada, que renova
        todo dia 1º. A conversão usa o MarkItDown, da Microsoft, e é feita em um
        servidor: o arquivo é enviado para lá e não fica armazenado. Imagens,
        áudio e vídeo não são suportados, e o texto de imagens dentro dos
        documentos não é reconhecido (não há OCR).
      </HelpToggle>

      {!isConfigured && (
        <ErrorAlert className="my-4">
          O serviço de conversão ainda não foi configurado neste ambiente.
        </ErrorAlert>
      )}

      {isUnavailable && (
        <ErrorAlert className="my-4">
          O serviço de conversão está indisponível no momento. Tente novamente
          mais tarde.
        </ErrorAlert>
      )}

      {quotaError && <ErrorAlert className="my-4">{quotaError}</ErrorAlert>}

      {quota && <QuotaSummary quota={quota} />}

      {isQuotaExhausted && (
        <ErrorAlert className="my-4">
          {`A cota mensal do conversor foi atingida. Ele volta a funcionar em ${formatResetDate(quota!.resets_at)}.`}
        </ErrorAlert>
      )}

      {canUpload && (
        <>
          <FileDropzone
            ref={dropzoneRef}
            label={DEFAULT_LABEL}
            ariaLabel="Clique ou arraste um arquivo para converter em Markdown"
            accept={extensions.length ? extensions.join(",") : undefined}
            onFiles={handleFiles}
          />

          <p className="mt-2 text-sm text-muted-foreground">
            Tamanho máximo: {formatFileSize(quota.max_file_bytes)} por arquivo
            {quota.available_file_bytes < quota.max_file_bytes
              ? ` (restam ${formatFileSize(quota.available_file_bytes)} da cota deste mês)`
              : ""}
            .
          </p>
          <FileList files={currentFile ? [currentFile] : []} />
        </>
      )}

      {error && <ErrorAlert className="my-4">{error}</ErrorAlert>}

      {isConverting && (
        <p
          className="mt-5 text-center wrap-anywhere text-muted-foreground"
          role="status"
        >
          <LoaderCircle className="mr-1.5 inline size-4 animate-spin" />
          Convertendo {currentFile?.name}…
          {(currentFile?.size as number) > LARGE_FILE_BYTES &&
            " Arquivos grandes podem levar alguns minutos."}
        </p>
      )}

      {result && (
        <TextOutput
          title="Resultado em Markdown"
          format="Markdown"
          text={result.markdown}
          emptyMessage="Nenhum conteúdo de texto foi encontrado neste arquivo."
          onCopyError={setError}
        />
      )}

      {(result || currentFile) && (
        <ToolActions>
          {result?.markdown && (
            <Button onClick={handleDownload}>
              <Download />
              Baixar .md
            </Button>
          )}
          <Button variant="destructive" onClick={handleClear}>
            <Trash2 />
            Limpar
          </Button>
        </ToolActions>
      )}
    </div>
  );
}

export default MarkItDown;

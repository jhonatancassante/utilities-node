"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/Button";
import FileDropzone from "@/components/FileDropzone";
import HelpToggle from "@/components/HelpToggle";
import StatusMessage from "@/components/StatusMessage";
import { downloadBlob } from "@/lib/client/files.ts";
import {
  convertFile,
  describeApiError,
  fetchQuota,
  fetchServiceInfo,
  findUnusedTicket,
  formatFileSize,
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
import useTransientFlag from "@/hooks/use-transient-flag.ts";
import styles from "./index.module.css";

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
    <section className={styles.quota} aria-labelledby="quota-title">
      <h2 id="quota-title" className={styles.quotaTitle}>
        Cota deste mês
      </h2>
      <progress
        className={`${styles.quotaBar} ${percent >= 90 ? styles.quotaBarFull : ""}`}
        value={quota.used_bytes}
        max={quota.limit_bytes}
        aria-labelledby="quota-title"
        aria-valuetext={`${percent}% usado`}
      >
        {percent}%
      </progress>
      <p className={styles.quotaText}>
        {formatFileSize(quota.used_bytes)} de{" "}
        {formatFileSize(quota.limit_bytes)} usados em {quota.files_count}{" "}
        {quota.files_count === 1 ? "arquivo" : "arquivos"}. Renova em{" "}
        {formatResetDate(quota.resets_at)}.
      </p>
    </section>
  );
}

function MarkItDown() {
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
  const [isCopied, setIsCopied] = useTransientFlag();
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

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result!.markdown);
      setIsCopied(true);
      setError("");
    } catch {
      setError(
        "Não foi possível copiar o Markdown automaticamente. Verifique as permissões do navegador.",
      );
    }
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
    setIsCopied(false);
  }

  return (
    <div className={styles.converter}>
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
        <StatusMessage type="inline-error">
          O serviço de conversão ainda não foi configurado neste ambiente.
        </StatusMessage>
      )}

      {isUnavailable && (
        <StatusMessage type="inline-error">
          O serviço de conversão está indisponível no momento. Tente novamente
          mais tarde.
        </StatusMessage>
      )}

      {quotaError && (
        <StatusMessage type="inline-error">{quotaError}</StatusMessage>
      )}

      {quota && <QuotaSummary quota={quota} />}

      {isQuotaExhausted && (
        <StatusMessage type="inline-error">
          {`A cota mensal do conversor foi atingida. Ele volta a funcionar em ${formatResetDate(quota!.resets_at)}.`}
        </StatusMessage>
      )}

      {canUpload && (
        <>
          <FileDropzone
            label={currentFile ? currentFile.name : DEFAULT_LABEL}
            ariaLabel="Clique ou arraste um arquivo para converter em Markdown"
            accept={extensions.length ? extensions.join(",") : undefined}
            onFiles={handleFiles}
          />

          <p className={styles.limitHint}>
            Tamanho máximo: {formatFileSize(quota.max_file_bytes)} por arquivo
            {quota.available_file_bytes < quota.max_file_bytes
              ? ` (restam ${formatFileSize(quota.available_file_bytes)} da cota deste mês)`
              : ""}
            .
          </p>
        </>
      )}

      {error && <StatusMessage type="inline-error">{error}</StatusMessage>}

      {isConverting && (
        <p className={styles.progress} role="status">
          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>{" "}
          Convertendo {currentFile?.name}…
          {(currentFile?.size as number) > LARGE_FILE_BYTES &&
            " Arquivos grandes podem levar alguns minutos."}
        </p>
      )}

      {result && (
        <section
          className={styles.outputContainer}
          aria-labelledby="markdown-title"
        >
          <div className={styles.outputHeader}>
            <h2 id="markdown-title" className={styles.sectionTitle}>
              Resultado em Markdown
            </h2>
            {result.markdown && (
              <button
                type="button"
                className={`${styles.copyButton} ${isCopied ? styles.copied : ""}`}
                onClick={handleCopy}
                aria-label="Copiar Markdown"
                title="Copiar Markdown"
              >
                <i
                  className={`fas ${isCopied ? "fa-check" : "fa-copy"}`}
                  aria-hidden="true"
                ></i>
                {isCopied ? "Copiado!" : "Copiar"}
              </button>
            )}
          </div>
          <pre className={styles.output}>
            <code>
              {result.markdown ||
                "Nenhum conteúdo de texto foi encontrado neste arquivo."}
            </code>
          </pre>
        </section>
      )}

      {(result || currentFile) && (
        <div className={styles.actions}>
          {result?.markdown && (
            <Button icon="fa-download" onClick={handleDownload}>
              Baixar .md
            </Button>
          )}
          <Button variant="danger" icon="fa-trash-alt" onClick={handleClear}>
            Limpar
          </Button>
        </div>
      )}
    </div>
  );
}

export default MarkItDown;

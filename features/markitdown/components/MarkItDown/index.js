// features/markitdown/components/MarkItDown/index.js
import { useEffect, useRef, useState } from "react";
import Button from "@/components/Button";
import FileDropzone from "@/components/FileDropzone";
import HelpToggle from "@/components/HelpToggle";
import StatusMessage from "@/components/StatusMessage";
import { downloadBlob } from "@/lib/client/files.js";
import {
  convertFile,
  fetchServiceInfo,
  formatFileSize,
  getMarkdownFilename,
  getServiceUrl,
} from "../../lib/markitdown-client.js";
import styles from "./index.module.css";

const DEFAULT_LABEL = "Clique ou arraste o arquivo aqui";

function hasExtension(filename, extensions) {
  const lower = filename.toLowerCase();

  return extensions.some((extension) => lower.endsWith(extension));
}

function MarkItDown() {
  const baseUrl = getServiceUrl();
  const [info, setInfo] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const requestRef = useRef(null);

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

  useEffect(() => {
    if (!isCopied) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setIsCopied(false), 2000);
    return () => window.clearTimeout(timeoutId);
  }, [isCopied]);

  useEffect(() => () => requestRef.current?.abort(), []);

  const isConfigured = Boolean(baseUrl);
  const isUnavailable = isConfigured && info?.unavailable;
  const extensions = info?.extensions || [];
  const isConverting = status === "converting";

  async function runConversion(file) {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    setStatus("converting");
    setError("");
    setResult(null);

    try {
      const response = await convertFile({
        baseUrl,
        file,
        signal: controller.signal,
      });

      setResult(response);
      setStatus("done");
    } catch (reason) {
      if (reason?.name === "AbortError") {
        return;
      }

      setError(reason.message);
      setStatus("error");
    }
  }

  function handleFiles(files) {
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

    const maxBytes = (info?.maxUploadMb || 0) * 1024 * 1024;

    if (maxBytes && file.size > maxBytes) {
      setError(
        `O arquivo tem ${formatFileSize(file.size)} e o limite é de ${info.maxUploadMb} MB.`,
      );
      return;
    }

    setCurrentFile(file);
    setError("");
    runConversion(file);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result.markdown);
      setIsCopied(true);
      setError("");
    } catch {
      setError(
        "Não foi possível copiar o Markdown automaticamente. Verifique as permissões do navegador.",
      );
    }
  }

  function handleDownload() {
    const blob = new Blob([result.markdown], {
      type: "text/markdown;charset=utf-8",
    });

    downloadBlob(blob, getMarkdownFilename(result.filename));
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
        e-mails do Outlook, TXT ou ZIP) e receba o conteúdo em Markdown, pronto
        para copiar ou baixar. A conversão usa o MarkItDown, da Microsoft, e é
        feita em um servidor: o arquivo é enviado para lá e não fica armazenado.
        Imagens, áudio e vídeo não são suportados, e o texto de imagens dentro
        dos documentos não é reconhecido (não há OCR).
      </HelpToggle>

      {!isConfigured && (
        <StatusMessage type="warning">
          O serviço de conversão ainda não foi configurado neste ambiente.
        </StatusMessage>
      )}

      {isUnavailable && (
        <StatusMessage type="error">
          O serviço de conversão está indisponível no momento. Tente novamente
          mais tarde.
        </StatusMessage>
      )}

      {isConfigured && !isUnavailable && (
        <>
          <FileDropzone
            label={currentFile ? currentFile.name : DEFAULT_LABEL}
            ariaLabel="Clique ou arraste um arquivo para converter em Markdown"
            accept={extensions.length ? extensions.join(",") : undefined}
            onFiles={handleFiles}
          />

          {info && !info.unavailable && (
            <p className={styles.limitHint}>
              Tamanho máximo: {info.maxUploadMb} MB.
            </p>
          )}
        </>
      )}

      <StatusMessage type="error">{error}</StatusMessage>

      {isConverting && (
        <p className={styles.progress} role="status">
          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>{" "}
          Convertendo {currentFile?.name}…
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

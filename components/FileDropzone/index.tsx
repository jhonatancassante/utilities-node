"use client";

// Área de upload por clique ou arrastar e soltar, reutilizável pelas
// ferramentas que recebem arquivos (PDF, CSV, JSON, TXT).
// O nome acessível é o próprio texto visível (WCAG 2.5.3); `ariaLabel` vira
// uma descrição adicional lida depois do nome.
import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import styles from "./index.module.css";

function FileDropzone({
  label,
  accept,
  multiple = false,
  onFiles,
  ariaLabel,
}: {
  label: ReactNode;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  ariaLabel?: string;
}) {
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function openPicker() {
    inputRef.current?.click();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files.length > 0) {
      onFiles(Array.from(event.dataTransfer.files));
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files!.length > 0) {
      onFiles(Array.from(event.target.files!));
    }
    // Permite selecionar o mesmo arquivo de novo depois de limpar a lista.
    event.target.value = "";
  }

  return (
    <div
      className={`${styles.dropzone} ${isDragging ? styles.dragging : ""}`}
      role="button"
      tabIndex={0}
      aria-describedby={ariaLabel ? hintId : undefined}
      onClick={openPicker}
      onKeyDown={handleKeyDown}
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <i className="fas fa-file-upload" aria-hidden="true"></i>
      <span>{label}</span>
      {ariaLabel && (
        <span id={hintId} className={styles.srOnly}>
          {ariaLabel}
        </span>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        tabIndex={-1}
        hidden
      />
    </div>
  );
}

export default FileDropzone;

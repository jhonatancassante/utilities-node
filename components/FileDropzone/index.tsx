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
  type Ref,
} from "react";
import { cn } from "cn";
import { FileUp } from "lucide-react";

function FileDropzone({
  label,
  accept,
  multiple = false,
  onFiles,
  ariaLabel,
  ref,
}: {
  label: ReactNode;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  ariaLabel?: string;
  // Para levar o foco à área quando o botão "Limpar" some da tela.
  ref?: Ref<HTMLDivElement>;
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
      ref={ref}
      className={cn(
        "flex w-full cursor-pointer flex-col items-center gap-2.5 rounded-lg border-2 border-dashed border-input px-5 py-7 text-center text-md leading-normal wrap-anywhere text-muted-foreground transition-colors hover:border-primary hover:bg-accent hover:text-primary",
        isDragging && "border-primary bg-accent text-primary",
      )}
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
      <FileUp className="size-7 text-primary" />
      <span>{label}</span>
      {ariaLabel && (
        <span id={hintId} className="sr-only">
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

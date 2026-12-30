// Utilitários de arquivo compartilhados pelas ferramentas (executam no navegador).

const REVOKE_DELAY_IN_MILLISECONDS = 1000; // 1 segundo

// Gera uma string AAAAMMDDHHmmSS para nomear arquivos baixados.
export function getFormattedTimestamp(date = new Date()) {
  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    date.getFullYear() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    pad(date.getSeconds())
  );
}

// Inicia o download de um Blob com o nome informado.
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Adia a liberação para não cancelar o download em alguns navegadores.
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_IN_MILLISECONDS);
}

// Indica se o nome do arquivo termina com a extensão informada (sem diferenciar
// maiúsculas de minúsculas). Ex.: `hasFileExtension(file, ".csv")`.
export function hasFileExtension(
  file: { name: string } | null | undefined,
  extension: string,
): boolean {
  return Boolean(file) && file!.name.toLowerCase().endsWith(extension);
}

// Ex.: "1,5 MB".
export function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1).replace(".", ",")} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

// Acrescenta arquivos PDF à seleção, sem repetir o mesmo arquivo.
// Arquivos diferentes podem ter o mesmo nome.
export function addPdfFiles<
  Item extends { name: string; size?: number; lastModified?: number },
>(
  current: Item[],
  incoming: Iterable<Item>,
): { ok: true; files: Item[] } | { ok: false; error: string } {
  const pdfs = Array.from(incoming).filter((file) =>
    hasFileExtension(file, ".pdf"),
  );

  if (pdfs.length === 0) {
    return {
      ok: false,
      error: "Por favor, selecione apenas arquivos .pdf.",
    };
  }

  const getFileKey = (file: Item) =>
    [file.name, file.size ?? "", file.lastModified ?? ""].join("::");
  const knownFiles = new Set(current.map(getFileKey));
  const added = pdfs.filter((file) => {
    const key = getFileKey(file);
    if (knownFiles.has(key)) {
      return false;
    }
    knownFiles.add(key);
    return true;
  });

  return { ok: true, files: [...current, ...added] };
}

// Lê um arquivo como texto, na codificação informada.
export function readTextFile(file: File, encoding = "UTF-8") {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(String(event.target!.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, encoding);
  });
}

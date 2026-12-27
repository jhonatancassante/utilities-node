// Utilitários de arquivo compartilhados pelas ferramentas (executam no navegador).

const REVOKE_DELAY_IN_MILLISECONDS = 1000; // 1 segundo

/**
 * Gera uma string AAAAMMDDHHmmSS para nomear arquivos baixados.
 * @param {Date} [date]
 */
export function getFormattedTimestamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");

  return (
    date.getFullYear() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    pad(date.getSeconds())
  );
}

/**
 * Inicia o download de um Blob com o nome informado.
 *
 * @param {Blob} blob
 * @param {string} filename
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Adia a liberação para não cancelar o download em alguns navegadores.
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_IN_MILLISECONDS);
}

/**
 * Indica se o nome do arquivo termina com a extensão informada (sem diferenciar
 * maiúsculas de minúsculas). Ex.: `hasFileExtension(file, ".csv")`.
 *
 * @param {File | undefined | null} file
 * @param {string} extension
 */
export function hasFileExtension(file, extension) {
  return Boolean(file) && file.name.toLowerCase().endsWith(extension);
}

/**
 * Lê um arquivo como texto, na codificação informada.
 *
 * @param {File} file
 * @param {string} [encoding]
 * @returns {Promise<string>}
 */
export function readTextFile(file, encoding = "UTF-8") {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(String(event.target.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, encoding);
  });
}

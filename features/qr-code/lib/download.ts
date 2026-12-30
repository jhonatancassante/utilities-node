import { getFormattedTimestamp } from "@/lib/client/files.ts";

// Captura um elemento do DOM como PNG com fundo transparente e inicia o
// download. O html2canvas-pro só roda no navegador, por isso é importado sob
// demanda (não entra no bundle inicial nem quebra a renderização no servidor).
export async function downloadElementAsPng(
  element: HTMLElement,
  filename = `qrcode_${getFormattedTimestamp()}.png`,
) {
  const { default: html2canvas } = await import("html2canvas-pro");

  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: null,
    logging: false,
    useCORS: true,
  });

  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

import { jest } from "@jest/globals";
import { PDFPage } from "pdf-lib";

// Textos desenhados pelas páginas do PDF enquanto `generate` roda, em ordem.
export async function getDrawnTexts(generate: () => unknown) {
  const drawText = jest.spyOn(PDFPage.prototype, "drawText");

  try {
    await generate();
    return drawText.mock.calls.map(([text]) => text);
  } finally {
    drawText.mockRestore();
  }
}

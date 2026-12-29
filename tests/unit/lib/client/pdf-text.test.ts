import { PDFDocument, StandardFonts } from "pdf-lib";
import { toSupportedText } from "@/lib/client/pdf-text.ts";

describe("lib/client/pdf-text.ts", () => {
  describe(".toSupportedText()", () => {
    test("Com texto copiado de outros programas", async () => {
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const textOf = (value: string | null) => toSupportedText(font, value);

      expect(textOf("Joa\u0303o")).toBe("João");
      expect(textOf("Rua\tA\u200b")).toBe("Rua A");
      expect(textOf("guarda\u2011chuva")).toBe("guarda-chuva");
      expect(textOf("Ÿ ẽ 魔")).toBe("Ÿ e ?");
      expect(textOf(null)).toBe("");
    });
  });
});

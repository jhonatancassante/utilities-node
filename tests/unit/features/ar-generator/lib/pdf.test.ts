import { jest } from "@jest/globals";
import { PDFDocument, PDFPage, StandardFonts } from "pdf-lib";
import {
  CODE128_PATTERNS,
  encodeCode128C,
  generateArPdf,
} from "@/features/ar-generator/lib/pdf.ts";
import { getDrawnTexts } from "@/tests/fixtures/drawn-texts.ts";

const MM = 72 / 25.4;

function makeRecord(index: number) {
  return {
    name: "DESTINATÁRIO " + index,
    cep: "13380-017",
    address: "AVENIDA JOÃO PESSOA",
    number: String(index),
    complement: "",
    neighborhood: "CENTRO",
    uf: "SP",
    city: "Nova Odessa",
    observation: "",
    sender: {
      name: "MUNICÍPIO DE NOVA ODESSA - SETOR DE TRIBUTAÇÃO E DÍVIDA ATIVA",
      cep: "13380-017",
      address: "AVENIDA JOÃO PESSOA",
      number: "777",
      complement: "",
      neighborhood: "CENTRO",
      uf: "SP",
      city: "Nova Odessa",
    },
  };
}

describe("features/ar-generator/lib/pdf.ts", () => {
  describe(".encodeCode128C()", () => {
    test("Codifica CEP numérico no conjunto C, como o JsBarcode do gerador original", () => {
      expect(encodeCode128C("13380017")).toEqual([105, 13, 38, 0, 17, 56, 106]);
    });

    test("Rejeita conteúdo vazio, ímpar ou não numérico no conjunto C", () => {
      expect(encodeCode128C("")).toEqual([]);
      expect(encodeCode128C("1338001")).toEqual([]);
      expect(encodeCode128C("13380A17")).toEqual([]);
    });
  });

  describe("CODE128_PATTERNS", () => {
    test("Os símbolos são todos diferentes e têm 11 módulos", () => {
      const symbols = CODE128_PATTERNS.slice(0, 106);

      expect(new Set(symbols).size).toBe(106);
      for (const symbol of symbols) {
        expect([...symbol].reduce((sum, run) => sum + Number(run), 0)).toBe(11);
      }
    });
  });

  describe(".generateArPdf()", () => {
    test("Gera ARs e etiquetas em páginas A4, incluindo etiqueta do remetente", async () => {
      const records = Array.from({ length: 5 }, (_, index) =>
        makeRecord(index + 1),
      );
      const result = await generateArPdf(
        records,
        true,
        null,
        new Date(2026, 10, 17, 13, 1, 2),
      );
      const document = await PDFDocument.load(result.bytes);

      expect(result.filename).toBe("AR_e_Etiquetas_20261117130102.pdf");
      expect(result.pageCount).toBe(5);
      expect(document.getPageCount()).toBe(5);
      document.getPages().forEach((page) => {
        expect(page.getWidth()).toBeCloseTo((210 * 72) / 25.4, 2);
        expect(page.getHeight()).toBeCloseTo((297 * 72) / 25.4, 2);
      });
    });

    test("Gera uma única página de etiquetas quando há até oito destinatários", async () => {
      const records = Array.from({ length: 5 }, (_, index) =>
        makeRecord(index + 1),
      );
      const result = await generateArPdf(records, false, null);

      expect(result.pageCount).toBe(4);
      expect((await PDFDocument.load(result.bytes)).getPageCount()).toBe(4);
    });

    test("Cada destinatário sai no seu AR e na sua etiqueta", async () => {
      const records = [
        makeRecord(1),
        { ...makeRecord(2), cep: "01310-100", neighborhood: "BELA VISTA" },
      ];
      const texts = await getDrawnTexts(() =>
        generateArPdf(records, false, null),
      );
      const countOf = (text: string) =>
        texts.filter((item) => item === text).length;

      for (const [text, count] of [
        ["DESTINATÁRIO 1", 2],
        ["DESTINATÁRIO 2", 2],
        ["AVENIDA JOÃO PESSOA, 2", 2],
        ["BELA VISTA", 2],
        ["01310-100 - NOVA ODESSA - SP", 1],
        ["01310-100", 1],
        ["13380-017", 1],
      ] as const) {
        expect([text, countOf(text)]).toEqual([text, count]);
      }
    });

    test("Desenha o código de barras do CEP", async () => {
      const drawRectangle = jest.spyOn(PDFPage.prototype, "drawRectangle");
      await generateArPdf([makeRecord(1)], false, null);
      // Só as barras têm 20 mm de altura.
      const bars = drawRectangle.mock.calls
        .map(([options]) => options!)
        .filter(({ height }) => Math.abs(height! - (20 * 72) / 25.4) < 0.01);
      drawRectangle.mockRestore();

      // Seis símbolos de 11 módulos e o de parada, com 13.
      const moduleWidth = (47 * 72) / 25.4 / 79;
      const widths = bars.map(({ width }) => Math.round(width! / moduleWidth));

      // Larguras das barras de 105, 13, 38, 0, 17, 56 e 106.
      expect(widths.join("")).toBe("2131231212221323122312");
    });

    test("Com caracteres que a fonte do PDF não tem", async () => {
      const record = { ...makeRecord(1), name: "Joa\u0303o\tda Silva 魔" };
      const texts = await getDrawnTexts(() =>
        generateArPdf([record], false, null),
      );

      expect(texts).toContain("JOÃO DA SILVA ?");
      expect(texts).toContain("João da Silva ?");
    });

    describe("Observação", () => {
      const texts = [
        [
          "comum",
          "Entregar na portaria dos fundos, das 8h às 17h, com o José ou com a Maria, no bloco B, 2",
        ],
        ["com 90 letras largas", "WWWWWWWWWW ".repeat(9).slice(0, 90)],
        ["com uma palavra sem espaços", "W".repeat(90)],
      ];
      // Medidas em mm: onde o texto começa e as bordas do campo, na folha.
      const fields = [
        { field: "etiqueta", left: 62, right: 103, bottom: 53.5 },
        { field: "AR", left: 109, right: 175, bottom: 84 },
      ];

      test.each(
        fields.flatMap((area) =>
          texts.map(([name, observation]) => ({ ...area, name, observation })),
        ),
      )(
        "$field, com texto $name: inteiro e dentro do campo",
        async ({ left, right, bottom, observation }) => {
          const drawText = jest.spyOn(PDFPage.prototype, "drawText");
          await generateArPdf(
            [{ ...makeRecord(1), observation: observation! }],
            false,
            null,
          );
          const lines = drawText.mock.calls.filter(
            ([, options]) => Math.abs(options!.x! - left * MM) < 0.01,
          );
          drawText.mockRestore();
          const font = await (
            await PDFDocument.create()
          ).embedFont(StandardFonts.Helvetica);
          const observationLines = lines.filter(
            ([text]) => text !== "Observação:",
          );

          expect(
            observationLines
              .map(([text]) => text)
              .join("")
              .replace(/ /g, "")
              .toUpperCase(),
          ).toBe(observation!.replace(/ /g, "").toUpperCase());
          for (const [text, options] of observationLines) {
            const { size, y } = options as { size: number; y: number };
            expect(left * MM + font.widthOfTextAtSize(text, size)).toBeLessThan(
              right * MM,
            );
            expect(y).toBeGreaterThan((297 - bottom) * MM);
          }
          // Uma linha embaixo da outra, sem encostar.
          observationLines.slice(1).forEach(([, options], index) => {
            const previous = observationLines[index]![1]!;
            expect(previous.y! - options!.y!).toBeGreaterThan(options!.size!);
          });
        },
      );
    });

    test("Rejeita a geração quando não há destinatários", async () => {
      await expect(generateArPdf([], false, null)).rejects.toThrow(
        "Inclua ao menos um destinatário para gerar o PDF.",
      );
    });
  });
});

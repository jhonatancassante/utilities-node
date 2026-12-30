import { jest } from "@jest/globals";

const html2canvasMock = jest.fn<() => Promise<{ toDataURL: () => string }>>();
jest.unstable_mockModule("html2canvas-pro", () => ({
  default: html2canvasMock,
}));

const { downloadElementAsPng } =
  await import("@/features/qr-code/lib/download.ts");

afterEach(() => {
  Reflect.deleteProperty(globalThis, "document");
  jest.clearAllMocks();
});

describe("features/qr-code/lib/download.ts", () => {
  describe(".downloadElementAsPng()", () => {
    test("Captura o elemento e baixa o PNG com o nome informado", async () => {
      const link: { click: jest.Mock; download?: string } = {
        click: jest.fn(),
      };
      globalThis.document = {
        createElement: jest.fn().mockReturnValue(link),
      } as unknown as Document;
      html2canvasMock.mockResolvedValue({
        toDataURL: jest
          .fn<() => string>()
          .mockReturnValue("data:image/png;base64,AAA"),
      });
      const element = {} as HTMLElement;

      await downloadElementAsPng(element, "qr.png");

      expect(html2canvasMock).toHaveBeenCalledWith(
        element,
        expect.objectContaining({ scale: 2, backgroundColor: null }),
      );
      expect(link).toMatchObject({
        download: "qr.png",
        href: "data:image/png;base64,AAA",
      });
      expect(link.click).toHaveBeenCalledTimes(1);
    });

    test("Sem nome, usa o padrão qrcode_<data>.png", async () => {
      const link: { click: jest.Mock; download?: string } = {
        click: jest.fn(),
      };
      globalThis.document = {
        createElement: jest.fn().mockReturnValue(link),
      } as unknown as Document;
      html2canvasMock.mockResolvedValue({ toDataURL: () => "data:," });

      await downloadElementAsPng({} as HTMLElement);

      expect(link.download).toMatch(/^qrcode_\d{14}\.png$/);
    });
  });
});

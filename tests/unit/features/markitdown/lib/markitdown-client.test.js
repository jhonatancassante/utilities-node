import { jest } from "@jest/globals";

import {
  convertFile,
  fetchServiceInfo,
  formatFileSize,
  getMarkdownFilename,
  getServiceUrl,
} from "@/features/markitdown/lib/markitdown-client.js";

function jsonResponse(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

describe("features/markitdown/lib/markitdown-client", () => {
  describe("getServiceUrl", () => {
    test("remove espaços e barras finais", () => {
      expect(getServiceUrl(" https://md.exemplo.com// ")).toBe(
        "https://md.exemplo.com",
      );
    });

    test("devolve vazio quando não configurado", () => {
      expect(getServiceUrl("")).toBe("");
      expect(getServiceUrl(undefined)).toBe(
        (process.env.NEXT_PUBLIC_MARKITDOWN_API_URL || "").replace(/\/+$/, ""),
      );
    });
  });

  describe("getMarkdownFilename", () => {
    test.each([
      ["relatorio.docx", "relatorio.md"],
      ["dados.2024.final.xlsx", "dados.2024.final.md"],
      ["sem-extensao", "sem-extensao.md"],
      ["C:\\pasta\\foto.png", "foto.md"],
      ["", "arquivo.md"],
      [".env", ".env.md"],
    ])("%s -> %s", (input, expected) => {
      expect(getMarkdownFilename(input)).toBe(expected);
    });
  });

  describe("formatFileSize", () => {
    test("usa B, KB e MB", () => {
      expect(formatFileSize(512)).toBe("512 B");
      expect(formatFileSize(1536)).toBe("1,5 KB");
      expect(formatFileSize(5 * 1024 * 1024)).toBe("5,0 MB");
    });
  });

  describe("fetchServiceInfo", () => {
    test("lê o limite de tamanho e as extensões aceitas", async () => {
      const fetchImpl = jest.fn(async () =>
        jsonResponse({
          status: "ok",
          maxUploadMb: 25,
          extensions: [".pdf", ".docx"],
        }),
      );

      await expect(
        fetchServiceInfo({ baseUrl: "https://md.exemplo.com", fetchImpl }),
      ).resolves.toEqual({ maxUploadMb: 25, extensions: [".pdf", ".docx"] });
      expect(fetchImpl).toHaveBeenCalledWith(
        "https://md.exemplo.com/health",
        expect.anything(),
      );
    });

    test("falha quando o serviço não responde bem", async () => {
      const fetchImpl = async () => jsonResponse({}, 503);

      await expect(
        fetchServiceInfo({ baseUrl: "https://x", fetchImpl }),
      ).rejects.toThrow("O serviço de conversão não respondeu.");
    });
  });

  describe("convertFile", () => {
    const file = new File(["a,b\n1,2"], "dados.csv", { type: "text/csv" });

    test("envia o arquivo", async () => {
      const fetchImpl = jest.fn(async () =>
        jsonResponse({ filename: "dados.csv", markdown: "| a | b |" }),
      );

      const result = await convertFile({
        baseUrl: "https://x",
        file,
        fetchImpl,
      });

      const [url, options] = fetchImpl.mock.calls[0];

      expect(url).toBe("https://x/convert");
      expect(options.method).toBe("POST");
      expect(options.body.get("file").name).toBe("dados.csv");
      expect(result.markdown).toBe("| a | b |");
    });

    test("mostra a mensagem do serviço em caso de erro", async () => {
      const fetchImpl = async () =>
        jsonResponse({ detail: "O arquivo excede o limite de 25 MB." }, 413);

      await expect(
        convertFile({ baseUrl: "https://x", file, fetchImpl }),
      ).rejects.toThrow("O arquivo excede o limite de 25 MB.");
    });

    test("usa mensagem padrão quando o erro não traz detalhe", async () => {
      const fetchImpl = async () => ({
        ok: false,
        status: 500,
        json: async () => {
          throw new Error("sem json");
        },
      });

      await expect(
        convertFile({ baseUrl: "https://x", file, fetchImpl }),
      ).rejects.toThrow("Não foi possível converter este arquivo.");
    });

    test("traduz falha de rede e preserva o cancelamento", async () => {
      await expect(
        convertFile({
          baseUrl: "https://x",
          file,
          fetchImpl: async () => {
            throw new TypeError("Failed to fetch");
          },
        }),
      ).rejects.toThrow("Não foi possível falar com o serviço de conversão.");

      const abort = Object.assign(new Error("abortado"), {
        name: "AbortError",
      });

      await expect(
        convertFile({
          baseUrl: "https://x",
          file,
          fetchImpl: async () => {
            throw abort;
          },
        }),
      ).rejects.toBe(abort);
    });
  });
});

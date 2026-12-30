import { jest } from "@jest/globals";

import {
  convertFile,
  describeApiError,
  fetchQuota,
  fetchServiceInfo,
  findUnusedTicket,
  formatFileSize,
  formatResetDate,
  getMarkdownFilename,
  getQuotaUsagePercent,
  getServiceUrl,
  requestUploadTicket,
} from "@/features/markitdown/lib/markitdown-client.ts";

type ConvertOptions = Parameters<typeof convertFile>[0];

const TICKET = "tiquete" + "-assinado";

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe("features/markitdown/lib/markitdown-client.ts", () => {
  describe(".getServiceUrl()", () => {
    test("Remove espaços e barras finais", () => {
      expect(getServiceUrl(" https://md.exemplo.com// ")).toBe(
        "https://md.exemplo.com",
      );
    });

    test("Devolve vazio quando não configurado", () => {
      expect(getServiceUrl("")).toBe("");
    });
  });

  describe(".getMarkdownFilename()", () => {
    test.each([
      ["relatorio.docx", "relatorio.md"],
      ["dados.2024.final.xlsx", "dados.2024.final.md"],
      ["sem-extensao", "sem-extensao.md"],
      ["C:\\pasta\\foto.png", "foto.md"],
      ["", "arquivo.md"],
      [".env", ".env.md"],
    ])("Com %p, devolve %p", (input, expected) => {
      expect(getMarkdownFilename(input)).toBe(expected);
    });
  });

  describe(".formatFileSize()", () => {
    test("Usa B, KB e MB", () => {
      expect(formatFileSize(512)).toBe("512 B");
      expect(formatFileSize(1536)).toBe("1,5 KB");
      expect(formatFileSize(5 * 1024 * 1024)).toBe("5,0 MB");
    });
  });

  describe(".fetchServiceInfo()", () => {
    test("Lê o limite de tamanho e as extensões aceitas", async () => {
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

    test("Falha quando o serviço não responde bem", async () => {
      const fetchImpl = async () => jsonResponse({}, 503);

      await expect(
        fetchServiceInfo({ baseUrl: "https://x", fetchImpl }),
      ).rejects.toThrow("O serviço de conversão não respondeu.");
    });
  });

  describe(".convertFile()", () => {
    const file = new File(["a,b\n1,2"], "dados.csv", { type: "text/csv" });

    test("Com tíquete de envio", async () => {
      const fetchImpl = jest.fn<typeof fetch>(async () =>
        jsonResponse({ filename: "dados.csv", markdown: "| a | b |" }),
      );

      const result = await convertFile({
        baseUrl: "https://x",
        file,
        ticket: TICKET,
        fetchImpl,
      });

      const [url, options] = fetchImpl.mock.calls[0]!;

      expect(url).toBe("https://x/convert");
      expect(options!.method).toBe("POST");
      expect(options!.headers).toEqual({
        Authorization: `Bearer ${TICKET}`,
      });
      expect(((options!.body as FormData).get("file") as File).name).toBe(
        "dados.csv",
      );
      expect(result.markdown).toBe("| a | b |");
    });

    test("Mostra a mensagem do serviço em caso de erro", async () => {
      const fetchImpl = async () =>
        jsonResponse({ detail: "O arquivo excede o limite de 25 MB." }, 413);

      await expect(
        convertFile({
          baseUrl: "https://x",
          file,
          fetchImpl,
        } as unknown as ConvertOptions),
      ).rejects.toThrow("O arquivo excede o limite de 25 MB.");
    });

    test("Usa mensagem padrão quando o erro não traz detalhe", async () => {
      const fetchImpl = async () =>
        ({
          ok: false,
          status: 500,
          json: async () => {
            throw new Error("sem json");
          },
        }) as unknown as Response;

      await expect(
        convertFile({
          baseUrl: "https://x",
          file,
          fetchImpl,
        } as unknown as ConvertOptions),
      ).rejects.toThrow("Não foi possível converter este arquivo.");
    });

    test("Traduz falha de rede e preserva o cancelamento", async () => {
      await expect(
        convertFile({
          baseUrl: "https://x",
          file,
          fetchImpl: async () => {
            throw new TypeError("Failed to fetch");
          },
        } as unknown as ConvertOptions),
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
        } as unknown as ConvertOptions),
      ).rejects.toBe(abort);
    });

    test("O erro avisa quando o tíquete não foi usado", async () => {
      const convert = (status: number) =>
        convertFile({
          baseUrl: "https://x",
          file: new File(["a"], "a.txt"),
          ticket: "t",
          fetchImpl: async () => jsonResponse({ detail: "erro" }, status),
        }).catch((error) => error.ticketUnused);

      expect(await convert(503)).toBe(true);
      expect(await convert(422)).toBeUndefined();
    });
  });

  describe(".fetchQuota()", () => {
    afterEach(() => {
      Reflect.deleteProperty(global, "fetch");
    });

    test("Com usuário autorizado", async () => {
      const quota = { limit_bytes: 800, used_bytes: 100, is_available: true };

      global.fetch = jest.fn(async () => jsonResponse(quota));

      await expect(fetchQuota()).resolves.toEqual(quota);
      expect(jest.mocked(global.fetch).mock.calls[0]![0]).toBe(
        "/api/v1/markitdown/quota",
      );
    });

    test("Com usuário sem permissão", async () => {
      global.fetch = jest.fn(async () =>
        jsonResponse(
          {
            name: "ForbiddenError",
            message: "Você não possui permissão para executar esta ação.",
            action: "Verifique se o seu usuário possui a feature necessária.",
          },
          403,
        ),
      );

      await expect(fetchQuota()).rejects.toMatchObject({
        statusCode: 403,
        message: "Você não possui permissão para executar esta ação.",
      });
    });
  });

  describe(".requestUploadTicket()", () => {
    afterEach(() => {
      Reflect.deleteProperty(global, "fetch");
    });

    test("Com arquivo válido", async () => {
      const response = { ticket: "t", max_bytes: 10, quota: {} };

      global.fetch = jest.fn(async () => jsonResponse(response, 201));

      await expect(
        requestUploadTicket({ filename: "a.pdf", size: 10 }),
      ).resolves.toEqual(response);

      const [url, options] = jest.mocked(global.fetch).mock.calls[0]!;

      expect(url).toBe("/api/v1/markitdown/tickets");
      expect(options!.method).toBe("POST");
      expect(JSON.parse(options!.body as string)).toEqual({
        filename: "a.pdf",
        size: 10,
      });
    });

    test("Com cota mensal esgotada", async () => {
      global.fetch = jest.fn(async () =>
        jsonResponse(
          {
            name: "QuotaExceededError",
            message: "A cota mensal do conversor foi atingida.",
            action: "Tente novamente a partir do dia 1º.",
          },
          429,
        ),
      );

      await expect(
        requestUploadTicket({ filename: "a.pdf", size: 10 }),
      ).rejects.toMatchObject({ statusCode: 429, name: "QuotaExceededError" });
    });
  });

  describe(".describeApiError()", () => {
    test("Com mensagem e ação", () => {
      expect(
        describeApiError({ message: "Erro.", action: "Tente de novo." }),
      ).toBe("Erro. Tente de novo.");
    });

    test("Sem ação", () => {
      expect(describeApiError({ message: "Erro." })).toBe("Erro.");
    });

    test("Sem erro", () => {
      expect(describeApiError(undefined)).toBe("");
    });
  });

  describe(".formatResetDate()", () => {
    test("Primeiro dia do mês usa ordinal", () => {
      expect(formatResetDate("2027-01-01T03:00:00.000Z")).toBe(
        "1º de janeiro de 2027",
      );
    });

    test("Usa o fuso de São Paulo", () => {
      expect(formatResetDate("2027-02-01T02:59:59.000Z")).toBe(
        "31 de janeiro de 2027",
      );
    });
  });

  describe(".getQuotaUsagePercent()", () => {
    test("Com uso parcial", () => {
      expect(getQuotaUsagePercent({ used_bytes: 200, limit_bytes: 800 })).toBe(
        25,
      );
    });

    test("Com uso acima do limite", () => {
      expect(getQuotaUsagePercent({ used_bytes: 900, limit_bytes: 800 })).toBe(
        100,
      );
    });

    test("Sem limite", () => {
      expect(getQuotaUsagePercent({ used_bytes: 1, limit_bytes: 0 })).toBe(0);
      expect(getQuotaUsagePercent(null)).toBe(0);
    });
  });

  describe(".findUnusedTicket()", () => {
    const file = { name: "a.pdf", size: 10 };
    const ticket = {
      filename: "a.pdf",
      max_bytes: 10,
      expires_at: "2999-01-01T00:00:00.000Z",
    };

    test("Reaproveita só para o mesmo arquivo e dentro da validade", () => {
      expect(findUnusedTicket(ticket, file)).toBe(ticket);
      expect(findUnusedTicket(null, file)).toBeNull();
      expect(findUnusedTicket(ticket, { ...file, size: 11 })).toBeNull();
      expect(findUnusedTicket(ticket, { ...file, name: "b.pdf" })).toBeNull();
      expect(
        findUnusedTicket(
          { ...ticket, expires_at: "2020-01-01T00:00:00.000Z" },
          file,
        ),
      ).toBeNull();
    });
  });
});

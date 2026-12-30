import { jest } from "@jest/globals";

import { ConfigurationError } from "@/infra/errors.ts";
import authorization from "@/models/authorization.ts";
import { checkService, requestService } from "@/models/status.ts";

describe("models/status.ts", () => {
  describe(".checkService()", () => {
    test("Serviço que responde", async () => {
      expect(await checkService(async () => {})).toEqual({
        is_available: true,
        response_time_in_milliseconds: expect.any(Number),
        reason: null,
      });
    });

    test("Serviço que não responde a tempo", async () => {
      expect(await checkService(() => new Promise(() => {}), 20)).toMatchObject(
        { is_available: false, reason: "Não respondeu a tempo." },
      );
    });

    test.each([
      [
        "SMTP",
        Object.assign(new Error("Senha errada: abc"), { code: "EAUTH" }),
        "A verificação falhou (EAUTH).",
      ],
      [
        "Conexão",
        new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } }),
        "A verificação falhou (ENOTFOUND).",
      ],
      [
        "Cloudinary",
        { error: { http_code: 401, message: "Chave errada: abc" } },
        "A verificação falhou (HTTP 401).",
      ],
      [
        "Sem configuração",
        new ConfigurationError({ message: "Falta a chave", action: "Ajuste" }),
        "Não está configurado no servidor.",
      ],
      ["Sem detalhes", undefined, "A verificação falhou."],
    ])(
      "Falha sem repetir a mensagem original: %s",
      async (_, error, reason) => {
        const result = await checkService(() => Promise.reject(error));

        expect(result).toMatchObject({ is_available: false, reason });
      },
    );
  });

  describe(".requestService()", () => {
    test.each([
      [200, { is_available: true, reason: null }],
      [
        404,
        { is_available: false, reason: "A verificação falhou (HTTP 404)." },
      ],
      [
        500,
        { is_available: false, reason: "A verificação falhou (HTTP 500)." },
      ],
    ])("Serviço que responde com o código %i", async (code, expected) => {
      jest
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(new Response(null, { status: code }));

      expect(
        await checkService(() => requestService("https://servico.test", {})),
      ).toMatchObject(expected);
    });
  });

  describe("Autorização da resposta", () => {
    const report = {
      updated_at: "2026-12-30T12:00:00.000Z",
      services: {
        email: {
          is_available: false,
          response_time_in_milliseconds: 10,
          reason: "A verificação falhou.",
        },
      },
    };

    test("Tempo e motivo só com `read:status:all`", () => {
      const filter = (features: string[]) =>
        authorization.filterOutput(
          { features },
          "read:status:services",
          report,
        );

      expect(filter([])).toEqual({
        updated_at: report.updated_at,
        services: { email: { is_available: false } },
      });
      expect(filter(["read:status:all"])).toEqual(report);
    });
  });
});

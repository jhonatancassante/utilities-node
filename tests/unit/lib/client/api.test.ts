import { jest } from "@jest/globals";
import requestAPI, { APIError } from "@/lib/client/api.ts";

describe("lib/client/api.ts", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe(".requestAPI()", () => {
    test("Realiza uma requisição e retorna a resposta JSON", async () => {
      const responseBody = { id: "user-id", username: "jhow" };
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: jest.fn<() => Promise<unknown>>().mockResolvedValue(responseBody),
      } as unknown as Response);

      const response = await requestAPI("/api/v1/users");

      expect(response).toEqual(responseBody);
      expect(fetch).toHaveBeenCalledWith("/api/v1/users", {
        headers: { Accept: "application/json" },
      });
    });

    test("Define o cabeçalho JSON quando existe corpo na requisição", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        json: jest.fn<() => Promise<unknown>>().mockResolvedValue({}),
      } as unknown as Response);

      await requestAPI("/api/v1/users", {
        method: "POST",
        body: JSON.stringify({ username: "jhow" }),
      });

      expect(fetch).toHaveBeenCalledWith("/api/v1/users", {
        method: "POST",
        body: JSON.stringify({ username: "jhow" }),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
    });

    test("Lança APIError com os detalhes retornados pela API", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: false,
        status: 400,
        json: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          name: "ValidationError",
          message: "O e-mail informado já está sendo utilizado.",
          action: "Utilize outro e-mail.",
        }),
      } as unknown as Response);

      await expect(requestAPI("/api/v1/users")).rejects.toMatchObject({
        name: "ValidationError",
        message: "O e-mail informado já está sendo utilizado.",
        action: "Utilize outro e-mail.",
        statusCode: 400,
      });
    });

    test("Sem conexão, a mensagem é em português; o cancelamento segue como está", async () => {
      jest
        .spyOn(globalThis, "fetch")
        .mockRejectedValue(new TypeError("Failed to fetch"));

      await expect(requestAPI("/api/v1/users")).rejects.toMatchObject({
        message: "Não foi possível falar com o site.",
        action: "Verifique sua conexão e tente novamente.",
        statusCode: undefined,
      });

      const abort = new DOMException("cancelado", "AbortError");
      jest.spyOn(globalThis, "fetch").mockRejectedValue(abort);

      await expect(requestAPI("/api/v1/users")).rejects.toBe(abort);
    });

    test("Usa uma mensagem padrão quando a resposta de erro não contém JSON", async () => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: false,
        status: 503,
        json: jest
          .fn<() => Promise<unknown>>()
          .mockRejectedValue(new Error("Resposta inválida")),
      } as unknown as Response);

      const request = requestAPI("/api/v1/users");

      await expect(request).rejects.toBeInstanceOf(APIError);
      await expect(request).rejects.toMatchObject({
        name: "APIError",
        message: "Não foi possível concluir a solicitação.",
        statusCode: 503,
      });
    });
  });
});

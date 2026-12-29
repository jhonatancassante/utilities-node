import { jest } from "@jest/globals";

import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import { ConfigurationError } from "@/infra/errors.ts";
import rateLimit from "@/models/rate-limit.ts";
import session from "@/models/session.ts";

function createWebRequest({
  path = "/",
  ...options
}: RequestInit & { path?: string } = {}) {
  return new Request(`http://localhost${path}`, options);
}

function echoRequest(
  { cookies, query, body }: ControllerRequest,
  response: ControllerResponse,
) {
  return response.status(200).json({ cookies, query, body });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("infra/controller.ts", () => {
  describe(".createController()", () => {
    test("Middleware que não é função lança ConfigurationError", () => {
      expect(() =>
        controller.createController(
          { GET: echoRequest },
          // @ts-expect-error middleware inválido de propósito
          { middlewares: ["x"] },
        ),
      ).toThrow(ConfigurationError);
    });

    test("Com erro inesperado, responde 500 sem expor a causa", async () => {
      jest.spyOn(console, "error").mockImplementation(() => {});
      const { GET } = controller.createController({
        GET: () => {
          throw new Error("detalhe interno");
        },
      });

      const response = await GET(createWebRequest());

      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({
        name: "InternalServerError",
        message: "Um erro interno não esperado aconteceu.",
        action: "Entre em contato com o suporte.",
        status_code: 500,
      });
    });

    test("Entrega cookies, parâmetros do endereço e da pasta", async () => {
      const { GET } = controller.createController({ GET: echoRequest });

      const response = await GET(
        createWebRequest({
          path: "/?page=2&tag=a&tag=b&id=falso",
          headers: { Cookie: "session_id=abc; other=1" },
        }),
        { params: Promise.resolve({ id: "verdadeiro" }) },
      );

      expect(response.headers.get("Cache-Control")).toBe("no-store");
      expect(await response.json()).toEqual({
        cookies: { session_id: "abc", other: "1" },
        query: { page: "2", tag: ["a", "b"], id: "verdadeiro" },
        body: "",
      });
    });

    test.each([
      [
        "objeto JSON",
        "application/json; charset=utf-8",
        '{"a":"ção"}',
        { a: "ção" },
      ],
      ["JSON vazio", "application/json", "", {}],
      ["texto", "text/plain", '{"a":1}', '{"a":1}'],
    ])("Com %s no corpo", async (_, contentType, body, expected) => {
      const { POST } = controller.createController({ POST: echoRequest });

      const response = await POST(
        createWebRequest({
          method: "POST",
          headers: { "Content-Type": contentType },
          body,
        }),
      );

      expect((await response.json()).body).toEqual(expected);
    });
  });

  describe(".injectUserOrAnonymousOnInvalidSession()", () => {
    test("Erros inesperados continuam sendo lançados", async () => {
      const unexpected = new Error("banco fora do ar");
      jest.spyOn(session, "findOneValidByToken").mockRejectedValue(unexpected);
      const next = jest.fn<() => Promise<Response>>();

      await expect(
        controller.injectUserOrAnonymousOnInvalidSession(
          { cookies: { session_id: "token" } } as unknown as ControllerRequest,
          {} as ControllerResponse,
          next,
        ),
      ).rejects.toBe(unexpected);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe(".limitRequests()", () => {
    const limits = { limit: 5, windowInSeconds: 60 };

    test("Conta as tentativas por IP e pelo texto tirado do pedido", async () => {
      const consumeSpy = jest.spyOn(rateLimit, "consume").mockResolvedValue();
      const next = jest.fn<() => Promise<Response>>();

      await controller.limitRequests("login", {
        ...limits,
        by: (request) => request.body.email,
      })(
        {
          headers: new Headers({ "x-real-ip": "203.0.113.1" }),
          body: { email: "a@example.com" },
        } as ControllerRequest,
        {} as ControllerResponse,
        next,
      );

      expect(consumeSpy).toHaveBeenCalledWith(
        "login:203.0.113.1:a@example.com",
        limits,
      );
      expect(next).toHaveBeenCalledTimes(1);
    });
  });
});

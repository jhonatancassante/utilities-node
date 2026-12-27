import { jest } from "@jest/globals";

import { ANONYMOUS_USER_FEATURES } from "@/configs/features.js";
import controller from "@/infra/controller.js";
import {
  ConfigurationError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@/infra/errors.js";
import rateLimit from "@/models/rate-limit.js";
import session from "@/models/session.js";
import user from "@/models/user.js";

function createResponse() {
  return { setHeader: jest.fn() };
}

const loggedUser = { id: "user-1", features: ["read:session"] };

afterEach(() => {
  jest.restoreAllMocks();
});

describe("infra/controller.js", () => {
  describe(".createController()", () => {
    test("Middleware que não é função lança ConfigurationError", () => {
      expect(() =>
        controller.createController({ GET: () => {} }, { middlewares: ["x"] }),
      ).toThrow(ConfigurationError);
    });

    test("Com erro inesperado, responde 500 sem expor a causa", async () => {
      jest.spyOn(console, "error").mockImplementation(() => {});
      const response = {
        setHeader: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };
      const handler = controller.createController({
        GET: () => {
          throw new Error("detalhe interno");
        },
      });

      await handler({ method: "GET", url: "/" }, response);

      expect(response.status).toHaveBeenCalledWith(500);
      expect(
        JSON.parse(JSON.stringify(response.json.mock.calls[0][0])),
      ).toEqual({
        name: "InternalServerError",
        message: "Um erro interno não esperado aconteceu.",
        action: "Entre em contato com o suporte.",
        status_code: 500,
      });
    });
  });

  describe(".setSessionCookie()", () => {
    test("Define cookie HttpOnly e sem cache", () => {
      const response = createResponse();

      controller.setSessionCookie(response, "abc");

      const [[, setCookie], [, cacheControl]] = response.setHeader.mock.calls;
      expect(setCookie).toContain("session_id=abc");
      expect(setCookie).toContain("HttpOnly");
      expect(setCookie).toContain("SameSite=Lax");
      expect(setCookie).toContain("Path=/");
      expect(setCookie).toContain(
        `Max-Age=${session.EXPIRATION_IN_MILLISECONDS / 1000}`,
      );
      expect(cacheControl).toContain("no-store");
    });
  });

  describe(".clearSessionCookie()", () => {
    test("Invalida o cookie", () => {
      const response = createResponse();

      controller.clearSessionCookie(response);

      const [, setCookie] = response.setHeader.mock.calls[0];
      expect(setCookie).toContain("session_id=invalid");
      expect(setCookie).toContain("Max-Age=-1");
      expect(setCookie).toContain("HttpOnly");
    });
  });

  describe(".injectAnonymousOrUser()", () => {
    test("Sem cookie, segue como usuário anônimo", async () => {
      const request = { cookies: {} };
      const next = jest.fn();

      await controller.injectAnonymousOrUser(request, createResponse(), next);

      expect(request.context.user.features).toEqual(ANONYMOUS_USER_FEATURES);
      expect(next).toHaveBeenCalledTimes(1);
    });

    test("Com sessão válida, injeta o usuário", async () => {
      jest
        .spyOn(session, "findOneValidByToken")
        .mockResolvedValue({ user_id: "user-1" });
      jest.spyOn(user, "findOneById").mockResolvedValue(loggedUser);
      const request = { cookies: { session_id: "token" } };

      await controller.injectAnonymousOrUser(
        request,
        createResponse(),
        jest.fn(),
      );

      expect(request.context.user).toBe(loggedUser);
    });

    test("Com sessão inválida, lança UnauthorizedError", async () => {
      jest
        .spyOn(session, "findOneValidByToken")
        .mockRejectedValue(new UnauthorizedError({}));
      const next = jest.fn();

      await expect(
        controller.injectAnonymousOrUser(
          { cookies: { session_id: "token" } },
          createResponse(),
          next,
        ),
      ).rejects.toThrow(UnauthorizedError);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe(".injectUserOrAnonymousOnInvalidSession()", () => {
    test("Sem cookie, segue como anônimo sem mexer no cookie", async () => {
      const request = { cookies: {} };
      const response = createResponse();
      const next = jest.fn();

      await controller.injectUserOrAnonymousOnInvalidSession(
        request,
        response,
        next,
      );

      expect(request.context.user.features).toContain("create:session");
      expect(response.setHeader).not.toHaveBeenCalled();
      expect(next).toHaveBeenCalledTimes(1);
    });

    test("Com sessão válida, injeta o usuário", async () => {
      jest
        .spyOn(session, "findOneValidByToken")
        .mockResolvedValue({ user_id: "user-1" });
      jest.spyOn(user, "findOneById").mockResolvedValue(loggedUser);
      const request = { cookies: { session_id: "token" } };
      const response = createResponse();

      await controller.injectUserOrAnonymousOnInvalidSession(
        request,
        response,
        jest.fn(),
      );

      expect(request.context.user).toBe(loggedUser);
      expect(response.setHeader).not.toHaveBeenCalled();
    });

    test.each([
      ["sessão expirada ou inexistente", new UnauthorizedError({})],
      ["usuário da sessão inexistente", new NotFoundError({})],
    ])("Com %s, segue como anônimo e limpa o cookie", async (_, error) => {
      jest.spyOn(session, "findOneValidByToken").mockRejectedValue(error);
      jest.spyOn(user, "findOneById").mockRejectedValue(error);
      const request = { cookies: { session_id: "token" } };
      const response = createResponse();
      const next = jest.fn();

      await controller.injectUserOrAnonymousOnInvalidSession(
        request,
        response,
        next,
      );

      expect(request.context.user.features).toContain("create:session");
      expect(response.setHeader.mock.calls[0][1]).toContain(
        "session_id=invalid",
      );
      expect(next).toHaveBeenCalledTimes(1);
    });

    test("Erros inesperados continuam sendo lançados", async () => {
      const unexpected = new Error("banco fora do ar");
      jest.spyOn(session, "findOneValidByToken").mockRejectedValue(unexpected);
      const next = jest.fn();

      await expect(
        controller.injectUserOrAnonymousOnInvalidSession(
          { cookies: { session_id: "token" } },
          createResponse(),
          next,
        ),
      ).rejects.toBe(unexpected);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe(".canRequest()", () => {
    test("Com a feature, chama next()", () => {
      const next = jest.fn();

      controller.canRequest("read:session")(
        { context: { user: loggedUser } },
        {},
        next,
      );

      expect(next).toHaveBeenCalledTimes(1);
    });

    test("Com uma das features aceitas, chama next()", () => {
      const next = jest.fn();

      controller.canRequest("create:migration", "read:session")(
        { context: { user: loggedUser } },
        {},
        next,
      );

      expect(next).toHaveBeenCalledTimes(1);
    });

    test("Sem a feature, lança ForbiddenError", () => {
      const next = jest.fn();

      expect(() =>
        controller.canRequest("create:migration")(
          { context: { user: loggedUser } },
          {},
          next,
        ),
      ).toThrow(ForbiddenError);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe(".limitRequests()", () => {
    const limits = { limit: 5, windowInSeconds: 60 };

    test("Conta as tentativas por IP e pelo texto tirado do pedido", async () => {
      const consumeSpy = jest.spyOn(rateLimit, "consume").mockResolvedValue();
      const next = jest.fn();

      await controller.limitRequests("login", {
        ...limits,
        by: (request) => request.body.email,
      })(
        {
          headers: { "x-real-ip": "203.0.113.1" },
          body: { email: "a@example.com" },
        },
        {},
        next,
      );

      expect(consumeSpy).toHaveBeenCalledWith(
        "login:203.0.113.1:a@example.com",
        limits,
      );
      expect(next).toHaveBeenCalledTimes(1);
    });

    test("Acima do limite, não chama next()", async () => {
      const exceeded = new Error("limite");
      jest.spyOn(rateLimit, "consume").mockRejectedValue(exceeded);
      const next = jest.fn();

      await expect(
        controller.limitRequests("login", limits)(
          { headers: {}, socket: { remoteAddress: "203.0.113.2" } },
          {},
          next,
        ),
      ).rejects.toBe(exceeded);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe(".requireJsonObjectBody()", () => {
    test("Com objeto no corpo, chama next()", () => {
      const next = jest.fn();

      controller.requireJsonObjectBody()({ body: { name: "x" } }, {}, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    test.each([undefined, null, "texto", 10, ["lista"]])(
      "Com corpo %p, lança ValidationError com a mensagem padrão",
      (body) => {
        const next = jest.fn();

        expect(() =>
          controller.requireJsonObjectBody()({ body }, {}, next),
        ).toThrow("O corpo da requisição deve ser um objeto JSON.");
        expect(next).not.toHaveBeenCalled();
      },
    );

    test("Usa a mensagem personalizada quando informada", () => {
      const middleware = controller.requireJsonObjectBody({
        message: "Mensagem própria.",
        action: "Ação própria.",
      });

      expect(() => middleware({ body: null }, {}, jest.fn())).toThrow(
        ValidationError,
      );
      expect(() => middleware({ body: null }, {}, jest.fn())).toThrow(
        "Mensagem própria.",
      );
    });
  });
});

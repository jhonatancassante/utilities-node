import * as cookie from "cookie";

import { ANONYMOUS_USER_FEATURES, type Feature } from "@/configs/features.ts";
import rateLimit from "@/models/rate-limit.ts";
import session, { type Session } from "@/models/session.ts";
import user, { type AnonymousUser, type User } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";
import {
  type ApplicationError,
  ConfigurationError,
  ForbiddenError,
  InternalServerError,
  MethodNotAllowedError,
  NotFoundError,
  PayloadTooLargeError,
  QuotaExceededError,
  UnauthorizedError,
  ValidationError,
} from "@/infra/errors.ts";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"] as const;

type Method = (typeof METHODS)[number];

export type ControllerRequest = {
  headers: Headers;
  cookies: Record<string, string | undefined>;
  // Os parâmetros do caminho e os do endereço. Um repetido no endereço vira lista.
  query: Record<string, string | string[] | undefined>;
  // O corpo vem de fora com qualquer formato: quem confere é o model, que o
  // recebe como `unknown`. Só aqui o projeto usa `any`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
  context: { user: User | AnonymousUser; session?: Session };
};

export type ControllerResponse = ReturnType<typeof createResponse>;

// Serve para os `<method>Handler` das rotas e para os middlewares.
export type Handler = (
  request: ControllerRequest,
  response: ControllerResponse,
  next: () => Promise<Response>,
) => Response | Promise<Response>;

// A foto de perfil vai em base64 dentro do JSON; o resto cabe em bem menos.
const MAX_BODY_BYTES = 3 * 1024 * 1024;

// Devolve uma função para cada método, que o `route.ts` exporta. Os que a rota
// não aceita também são exportados: sozinho, o Next.js responderia 405 sem corpo.
function createController(
  handlers: Partial<Record<Method, Handler | Handler[]>>,
  { middlewares = [] }: { middlewares?: Handler[] } = {},
) {
  middlewares.forEach((middleware, index) => {
    if (typeof middleware !== "function") {
      throw new ConfigurationError({
        message: `O middleware na posição ${index} não é uma função.`,
        action:
          "Confira se o middleware está exportado corretamente e se o nome está correto.",
      });
    }
  });

  const allowedMethods = Object.keys(handlers).join(", ");

  return Object.fromEntries(
    METHODS.map((method) => {
      const handler = handlers[method];
      const stack = handler
        ? [...middlewares, handler].flat()
        : [createOnNoMatchHandler(allowedMethods)];

      return [method, createRouteHandler(stack)];
    }),
  ) as Record<Method, ReturnType<typeof createRouteHandler>>;
}

function createRouteHandler(stack: Handler[]) {
  return async function routeHandler(
    webRequest: Request,
    { params }: { params?: Promise<Record<string, string>> } = {},
  ) {
    const response = createResponse();

    try {
      const request = await createRequest(webRequest, await params);
      return await runStack(stack, request, response);
    } catch (error) {
      return onErrorHandler(error as ApplicationError, response);
    }
  };
}

async function runStack(
  [handler, ...rest]: Handler[],
  request: ControllerRequest,
  response: ControllerResponse,
): Promise<Response> {
  return handler!(request, response, () => runStack(rest, request, response));
}

async function createRequest(
  webRequest: Request,
  params?: Record<string, string>,
) {
  return {
    headers: webRequest.headers,
    cookies: cookie.parseCookie(webRequest.headers.get("cookie") ?? ""),
    query: {
      ...parseQuery(new URL(webRequest.url).searchParams),
      ...params,
    },
    body: await parseBody(webRequest),
    // Quem preenche o `context` são os middlewares `inject...`.
  } as ControllerRequest;
}

// Parâmetro repetido no endereço vira lista.
function parseQuery(searchParams: URLSearchParams) {
  return Object.fromEntries(
    [...new Set(searchParams.keys())].map((key) => {
      const values = searchParams.getAll(key);
      return [key, values.length > 1 ? values : values[0]];
    }),
  );
}

async function parseBody(webRequest: Request) {
  const chunks: Uint8Array[] = [];
  let size = 0;

  for await (const chunk of webRequest.body ?? []) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
    chunks.push(chunk);
  }

  const text = Buffer.concat(chunks).toString("utf8");

  const contentType = webRequest.headers.get("content-type")?.toLowerCase();

  if (!contentType?.includes("application/json")) {
    return text;
  }

  try {
    return text ? JSON.parse(text) : {};
  } catch (error) {
    throw new ValidationError({
      message: "O corpo da requisição não é um JSON válido.",
      action: "Corrija o JSON enviado e tente novamente.",
      cause: error,
    });
  }
}

function createResponse() {
  const headers = new Headers({ "Cache-Control": "no-store" });
  let status = 200;

  return {
    setHeader(name: string, value: string) {
      headers.set(name, value);
    },
    status(statusCode: number) {
      status = statusCode;
      return this;
    },
    json(body: unknown) {
      return Response.json(body, { status, headers });
    },
  };
}

function createOnNoMatchHandler(allowedMethods: string): Handler {
  return function onNoMatchHandler(request, response) {
    const publicErrorObject = new MethodNotAllowedError();

    response.setHeader("Allow", allowedMethods);
    return response
      .status(publicErrorObject.statusCode)
      .json(publicErrorObject);
  };
}

function onErrorHandler(error: ApplicationError, response: ControllerResponse) {
  if (error instanceof UnauthorizedError) {
    clearSessionCookie(response);
  }

  if (error instanceof QuotaExceededError && error.retryAfterSeconds) {
    response.setHeader("Retry-After", String(error.retryAfterSeconds));
  }

  if (error.isPublic) {
    return response.status(error.statusCode).json(error);
  }

  const publicErrorObject = new InternalServerError({
    statusCode: error.statusCode,
    cause: error,
  });

  console.error(publicErrorObject);

  return response.status(publicErrorObject.statusCode).json(publicErrorObject);
}

function setSessionCookie(response: ControllerResponse, sessionToken: string) {
  const setCookie = cookie.stringifySetCookie({
    name: "session_id",
    value: sessionToken,
    path: "/",
    maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  response.setHeader("Set-Cookie", setCookie);
  response.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );
}

function clearSessionCookie(response: ControllerResponse) {
  const setCookie = cookie.stringifySetCookie({
    name: "session_id",
    value: "invalid",
    path: "/",
    maxAge: -1,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  response.setHeader("Set-Cookie", setCookie);
  response.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );
}

async function injectAnonymousOrUser(
  request: ControllerRequest,
  response: ControllerResponse,
  next: () => Promise<Response>,
) {
  if (request.cookies?.session_id) {
    await injectAuthenticatedUser(request);
  } else {
    injectAnonymousUser(request);
  }

  return next();
}

async function injectUserOrAnonymousOnInvalidSession(
  request: ControllerRequest,
  response: ControllerResponse,
  next: () => Promise<Response>,
) {
  if (!request.cookies?.session_id) {
    injectAnonymousUser(request);
    return next();
  }

  try {
    await injectAuthenticatedUser(request);
  } catch (error) {
    if (!(
      error instanceof UnauthorizedError || error instanceof NotFoundError
    )) {
      throw error;
    }

    clearSessionCookie(response);
    injectAnonymousUser(request);
  }

  return next();
}

async function injectAuthenticatedUser(request: ControllerRequest) {
  const sessionToken = request.cookies.session_id;
  const sessionObject = await session.findOneValidByToken(sessionToken);
  const userObject = await user.findOneById(sessionObject.user_id);

  request.context = {
    ...request.context,
    user: userObject,
    session: sessionObject,
  };
}

function injectAnonymousUser(request: ControllerRequest) {
  const anonymousUserObject: AnonymousUser = {
    features: ANONYMOUS_USER_FEATURES,
  };

  request.context = {
    ...request.context,
    user: anonymousUserObject,
  };
}

// Com mais de uma feature, basta ter uma delas.
function canRequest(...features: Feature[]): Handler {
  return function canRequestMiddleware(request, response, next) {
    const userTryingToRequest = request.context.user;

    if (
      features.some((feature) =>
        authorization.can(userTryingToRequest, feature),
      )
    ) {
      return next();
    }

    throw new ForbiddenError({
      message: "Você não possui permissão para executar esta ação.",
      action:
        features.length === 1
          ? `Verifique se o seu usuário possui a feature "${features[0]}".`
          : `Verifique se o seu usuário possui uma das features: "${features.join('", "')}".`,
    });
  };
}

// Limita as tentativas por IP ou, com `by`, por um texto tirado do pedido.
// `x-real-ip` é definido pela Vercel e não pode ser forjado pelo visitante. Fora
// dela, `x-forwarded-for` só serve para o ambiente local: quem chama pode forjar.
function limitRequests(
  name: string,
  {
    limit,
    windowInSeconds,
    by = () => "",
  }: {
    limit: number;
    windowInSeconds: number;
    by?: (request: ControllerRequest) => string;
  },
): Handler {
  return async function limitRequestsMiddleware(request, response, next) {
    const ip =
      request.headers.get("x-real-ip") ??
      request.headers.get("x-forwarded-for") ??
      "";
    await rateLimit.consume(`${name}:${ip}:${by(request)}`, {
      limit,
      windowInSeconds,
    });

    return next();
  };
}

function requireJsonObjectBody({
  message = "O corpo da requisição deve ser um objeto JSON.",
  action = "Envie um objeto com os campos a serem alterados.",
}: { message?: string; action?: string } = {}): Handler {
  return function requireJsonObjectBodyMiddleware(request, response, next) {
    const body = request.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new ValidationError({ message, action });
    }

    return next();
  };
}

const controller = {
  createController,
  setSessionCookie,
  clearSessionCookie,
  injectAnonymousOrUser,
  injectUserOrAnonymousOnInvalidSession,
  canRequest,
  limitRequests,
  requireJsonObjectBody,
};

export default controller;

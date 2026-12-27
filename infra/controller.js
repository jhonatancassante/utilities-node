import * as cookie from "cookie";

import { ANONYMOUS_USER_FEATURES } from "@/configs/features.js";
import rateLimit from "@/models/rate-limit.js";
import session from "@/models/session.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";
import {
  ConfigurationError,
  ForbiddenError,
  InternalServerError,
  MethodNotAllowedError,
  NotFoundError,
  PayloadTooLargeError,
  QuotaExceededError,
  UnauthorizedError,
  ValidationError,
} from "@/infra/errors.js";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];

// A foto de perfil vai em base64 dentro do JSON; o resto cabe em bem menos.
const MAX_BODY_BYTES = 3 * 1024 * 1024;

// Devolve uma função para cada método, que o `route.js` exporta. Os que a rota
// não aceita também são exportados: sozinho, o Next.js responderia 405 sem corpo.
function createController(handlers, { middlewares = [] } = {}) {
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
      const stack = handlers[method]
        ? [...middlewares, handlers[method]].flat()
        : [createOnNoMatchHandler(allowedMethods)];

      return [method, createRouteHandler(stack)];
    }),
  );
}

function createRouteHandler(stack) {
  return async function routeHandler(webRequest, { params } = {}) {
    const response = createResponse();
    let request;

    try {
      request = await createRequest(webRequest, await params);
      return await runStack(stack, request, response);
    } catch (error) {
      return onErrorHandler(error, response);
    }
  };
}

function runStack([handler, ...rest], request, response) {
  return handler(request, response, () => runStack(rest, request, response));
}

async function createRequest(webRequest, params) {
  return {
    headers: webRequest.headers,
    cookies: cookie.parseCookie(webRequest.headers.get("cookie") ?? ""),
    query: {
      ...parseQuery(new URL(webRequest.url).searchParams),
      ...params,
    },
    body: await parseBody(webRequest),
  };
}

// Parâmetro repetido no endereço vira lista.
function parseQuery(searchParams) {
  return Object.fromEntries(
    [...new Set(searchParams.keys())].map((key) => {
      const values = searchParams.getAll(key);
      return [key, values.length > 1 ? values : values[0]];
    }),
  );
}

async function parseBody(webRequest) {
  const chunks = [];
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
    setHeader(name, value) {
      headers.set(name, value);
    },
    status(statusCode) {
      status = statusCode;
      return this;
    },
    json(body) {
      return Response.json(body, { status, headers });
    },
  };
}

function createOnNoMatchHandler(allowedMethods) {
  return function onNoMatchHandler(request, response) {
    const publicErrorObject = new MethodNotAllowedError();

    response.setHeader("Allow", allowedMethods);
    return response
      .status(publicErrorObject.statusCode)
      .json(publicErrorObject);
  };
}

function onErrorHandler(error, response) {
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

function setSessionCookie(response, sessionToken) {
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

function clearSessionCookie(response) {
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

async function injectAnonymousOrUser(request, response, next) {
  if (request.cookies?.session_id) {
    await injectAuthenticatedUser(request);
  } else {
    injectAnonymousUser(request);
  }

  return next();
}

async function injectUserOrAnonymousOnInvalidSession(request, response, next) {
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

async function injectAuthenticatedUser(request) {
  const sessionToken = request.cookies.session_id;
  const sessionObject = await session.findOneValidByToken(sessionToken);
  const userObject = await user.findOneById(sessionObject.user_id);

  request.context = {
    ...request.context,
    user: userObject,
  };
}

function injectAnonymousUser(request) {
  const anonymousUserObject = {
    features: ANONYMOUS_USER_FEATURES,
  };

  request.context = {
    ...request.context,
    user: anonymousUserObject,
  };
}

// Com mais de uma feature, basta ter uma delas.
function canRequest(...features) {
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
function limitRequests(name, { limit, windowInSeconds, by = () => "" }) {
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
} = {}) {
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

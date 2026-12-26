import { createRouter } from "next-connect";
import * as cookie from "cookie";

import { ANONYMOUS_USER_FEATURES } from "@/configs/features.js";
import rateLimit from "@/models/rate-limit.js";
import session from "@/models/session.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";
import {
  BannedUserError,
  TimedOutUserError,
  ConfigurationError,
  ConflictError,
  ForbiddenError,
  InternalServerError,
  MethodNotAllowedError,
  NotFoundError,
  QuotaExceededError,
  UnauthorizedError,
  ValidationError,
} from "@/infra/errors.js";

function createController(handlers, { middlewares = [] } = {}) {
  const router = createRouter();

  router.use(setNoStoreHeader);

  if (middlewares.length > 0) {
    middlewares.forEach((middleware, index) => {
      if (typeof middleware !== "function") {
        throw new ConfigurationError({
          message: `O middleware na posição ${index} não é uma função.`,
          action:
            "Confira se o middleware está exportado corretamente e se o nome está correto.",
        });
      }
    });

    router.use(...middlewares);
  }

  for (const [method, handler] of Object.entries(handlers)) {
    const stack = Array.isArray(handler) ? handler : [handler];
    router[method.toLowerCase()](...stack);
  }

  const allowedMethods = Object.keys(handlers).join(", ");

  return router.handler({
    onNoMatch: createOnNoMatchHandler(allowedMethods),
    onError: onErrorHandler,
  });
}

function setNoStoreHeader(request, response, next) {
  response.setHeader("Cache-Control", "no-store");
  return next();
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

function onErrorHandler(error, request, response) {
  if (error instanceof UnauthorizedError) {
    clearSessionCookie(response);
  }

  if (error instanceof QuotaExceededError && error.retryAfterSeconds) {
    response.setHeader("Retry-After", String(error.retryAfterSeconds));
  }

  if (
    error instanceof BannedUserError ||
    error instanceof TimedOutUserError ||
    error instanceof ConflictError ||
    error instanceof ForbiddenError ||
    error instanceof NotFoundError ||
    error instanceof QuotaExceededError ||
    error instanceof ValidationError ||
    error instanceof UnauthorizedError
  ) {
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

function canRequest(feature) {
  return function canRequestMiddleware(request, response, next) {
    const userTryingToRequest = request.context.user;

    if (authorization.can(userTryingToRequest, feature)) {
      return next();
    }

    throw new ForbiddenError({
      message: "Você não possui permissão para executar esta ação.",
      action: `Verifique se o seu usuário possui a feature "${feature}".`,
    });
  };
}

// Limita as tentativas por IP ou, com `by`, por um texto tirado do pedido.
// `x-real-ip` é definido pela Vercel e não pode ser forjado pelo visitante.
function limitRequests(name, { limit, windowInSeconds, by = () => "" }) {
  return async function limitRequestsMiddleware(request, response, next) {
    const ip =
      request.headers["x-real-ip"] ?? request.socket?.remoteAddress ?? "";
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

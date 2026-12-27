import controller from "@/infra/controller.js";
import authentication from "@/models/authentication.js";
import loginCode from "@/models/login-code.js";
import session from "@/models/session.js";
import authorization from "@/models/authorization.js";

import { ForbiddenError, ValidationError } from "@/infra/errors.js";
import { startSession } from "@/lib/server/start-session.js";

export default controller.createController(
  {
    POST: [
      controller.canRequest("create:session"),
      controller.limitRequests("login", {
        limit: 50,
        windowInSeconds: 15 * 60,
      }),
      // Por IP e e-mail juntos: ninguém consegue bloquear a conta de outro.
      controller.limitRequests("login-email", {
        limit: 10,
        windowInSeconds: 15 * 60,
        by: (request) =>
          String(request.body?.email ?? "")
            .trim()
            .toLowerCase(),
      }),
      postHandler,
    ],
    DELETE: deleteHandler,
  },
  { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
);

async function postHandler(request, response) {
  const userTryingToCreate = request.context.user;
  const userInputValues = request.body;
  const hasRequiredCredentials =
    userInputValues !== null &&
    typeof userInputValues === "object" &&
    !Array.isArray(userInputValues) &&
    typeof userInputValues.email === "string" &&
    userInputValues.email.trim().length > 0 &&
    typeof userInputValues.password === "string" &&
    userInputValues.password.length > 0;

  if (!hasRequiredCredentials) {
    throw new ValidationError({
      message: "E-mail e senha são obrigatórios para fazer login.",
      action:
        "Verifique se você enviou os campos corretamente e tente novamente.",
    });
  }

  const authenticatedUser = await authentication.getUser(
    userInputValues.email.trim(),
    userInputValues.password,
  );

  if (!authorization.can(authenticatedUser, "create:session")) {
    throw new ForbiddenError({
      message: "Você não possui permissão para fazer login.",
      action: "Contate o suporte caso você acredite que isso é um erro.",
    });
  }

  const sentCode = await loginCode.send(authenticatedUser);

  // Só acontece enquanto a migration que cria a tabela não foi aplicada.
  if (!sentCode) {
    return startSession(response, authenticatedUser);
  }

  const secureOutputValues = authorization.filterOutput(
    userTryingToCreate,
    "create:login_code",
    { login_code_id: sentCode.id, expires_at: sentCode.expires_at },
  );

  return response.status(202).json(secureOutputValues);
}

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
  const sessionToken = request.cookies.session_id;

  const sessionObject = await session.findOneValidByToken(sessionToken);
  const expiredSession = await session.expireById(sessionObject.id);
  controller.clearSessionCookie(response);

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:session",
    expiredSession,
  );

  return response.status(200).json(secureOutputValues);
}

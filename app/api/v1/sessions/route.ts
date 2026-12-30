import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authentication from "@/models/authentication.ts";
import loginCode from "@/models/login-code.ts";
import session from "@/models/session.ts";
import authorization from "@/models/authorization.ts";

import { ForbiddenError, ValidationError } from "@/infra/errors.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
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
          by: ({ body }) =>
            typeof body?.email === "string"
              ? body.email.trim().toLowerCase()
              : "",
        }),
        postHandler,
      ],
      DELETE: deleteHandler,
    },
    { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
  );

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user;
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

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "create:login_code",
    { login_code_id: sentCode.id, expires_at: sentCode.expires_at },
  );

  return response.status(202).json(secureOutputValues);
}

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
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

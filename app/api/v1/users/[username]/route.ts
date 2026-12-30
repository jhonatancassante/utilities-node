import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import user, { type User } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";
import session from "@/models/session.ts";
import { ForbiddenError } from "@/infra/errors.ts";
import { updateUser } from "@/lib/server/update-user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController({
    GET: [controller.injectUserOrAnonymousOnInvalidSession, getHandler],
    PATCH: [
      controller.injectAnonymousOrUser,
      controller.canRequest("update:user"),
      controller.requireJsonObjectBody(),
      patchHandler,
    ],
  });

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const username = request.query.username;
  const userFound = await user.findOneByUsername(username);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user",
    userFound,
  );

  return response.status(200).json(secureOutputValues);
}

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const username = request.query.username;
  const userTryingToPatch = request.context.user as User;
  const targetUser = await user.findOneByUsername(username);

  if (!authorization.can(userTryingToPatch, "update:user", targetUser)) {
    throw new ForbiddenError({
      message: "Você não possui permissão para executar esta ação.",
      action: 'Verifique se o seu usuário possui a feature "update:user".',
    });
  }

  const updatedUser = await updateUser({
    actor: userTryingToPatch,
    targetUser,
    body: request.body,
  });

  // A troca de senha encerra todas as sessões; quem trocou continua logado.
  if (request.body.password && userTryingToPatch.id === targetUser.id) {
    const newSession = await session.create(targetUser.id);
    controller.setSessionCookie(response, newSession.token);
  }

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:user",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

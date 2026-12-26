import controller from "@/infra/controller.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";
import session from "@/models/session.js";
import { ForbiddenError } from "@/infra/errors.js";
import { updateUser } from "@/lib/server/update-user.js";

export const config = {
  api: { bodyParser: { sizeLimit: "3mb" } },
};

export default controller.createController({
  GET: [controller.injectUserOrAnonymousOnInvalidSession, getHandler],
  PATCH: [
    controller.injectAnonymousOrUser,
    controller.canRequest("update:user"),
    controller.requireJsonObjectBody(),
    patchHandler,
  ],
});

async function getHandler(request, response) {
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

async function patchHandler(request, response) {
  const username = request.query.username;
  const userTryingToUpdate = request.context.user;
  const targetUser = await user.findOneByUsername(username);

  if (!authorization.can(userTryingToUpdate, "update:user", targetUser)) {
    throw new ForbiddenError({
      message: "Você não possui permissão para executar esta ação.",
      action: 'Verifique se o seu usuário possui a feature "update:user".',
    });
  }

  const updatedUser = await updateUser({
    actor: userTryingToUpdate,
    targetUser,
    body: request.body,
  });

  // A troca de senha encerra todas as sessões; quem trocou continua logado.
  if (request.body.password && userTryingToUpdate.id === targetUser.id) {
    const newSession = await session.create(targetUser.id);
    controller.setSessionCookie(response, newSession.token);
  }

  const secureOutputValues = authorization.filterOutput(
    userTryingToUpdate,
    "read:user",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

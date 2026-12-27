import controller from "@/infra/controller.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";
import session from "@/models/session.js";
import { ForbiddenError } from "@/infra/errors.js";
import { updateUser } from "@/lib/server/update-user.js";

export const config = {
  api: { bodyParser: { sizeLimit: "3mb" } },
};

export default controller.createController(
  {
    GET: [controller.canRequest("read:user:others"), getHandler],
    PATCH: [authorizePatch, controller.requireJsonObjectBody(), patchHandler],
  },
  { middlewares: [controller.injectAnonymousOrUser] },
);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const userFound = await user.findOneByUsername(request.query.username);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:others",
    userFound,
  );

  return response.status(200).json(secureOutputValues);
}

const PERMISSION_FIELDS = new Map([
  ["features", "update:user:features"],
  ["role_id", "update:user:role"],
]);

function authorizePatch(request, response, next) {
  const fields = Object.keys(request.body ?? {});
  const requiredFeatures = new Set(
    fields.map((field) => PERMISSION_FIELDS.get(field) ?? "update:user:others"),
  );

  if (fields.length === 0) {
    requiredFeatures.add("update:user:others");
  }

  for (const requiredFeature of requiredFeatures) {
    if (!authorization.can(request.context.user, requiredFeature)) {
      throw new ForbiddenError({
        message: "Você não possui permissão para executar esta ação.",
        action: `Verifique se o seu usuário possui a feature "${requiredFeature}".`,
      });
    }
  }

  return next();
}

async function patchHandler(request, response) {
  const userTryingToUpdate = request.context.user;
  const targetUser = await user.findOneByUsername(request.query.username);

  const updatedUser = await updateUser({
    actor: userTryingToUpdate,
    targetUser,
    body: request.body,
    options: {
      allowFeatures: true,
      allowPosition: true,
      actorUserId: userTryingToUpdate.id,
    },
  });

  // A troca de senha encerra todas as sessões; quem trocou continua logado.
  if (request.body.password && userTryingToUpdate.id === targetUser.id) {
    const newSession = await session.create(targetUser.id);
    controller.setSessionCookie(response, newSession.token);
  }

  const secureOutputValues = authorization.filterOutput(
    userTryingToUpdate,
    "read:user:others",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import user, { type User } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";
import session from "@/models/session.ts";
import type { Feature } from "@/configs/features.ts";
import { ForbiddenError } from "@/infra/errors.ts";
import { updateUser } from "@/lib/server/update-user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:user:others"), getHandler],
      PATCH: [authorizePatch, controller.requireJsonObjectBody(), patchHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const userFound = await user.findOneByUsername(request.query.username);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:others",
    userFound,
  );

  return response.status(200).json(secureOutputValues);
}

const PERMISSION_FIELDS = new Map<string, Feature>([
  ["features", "update:user:features"],
  ["role_id", "update:user:role"],
]);

function authorizePatch(
  request: ControllerRequest,
  response: ControllerResponse,
  next: () => Promise<Response>,
) {
  const fields = Object.keys(request.body ?? {});
  const requiredFeatures = new Set<Feature>(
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

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user as User;
  const targetUser = await user.findOneByUsername(request.query.username);

  const updatedUser = await updateUser({
    actor: userTryingToPatch,
    targetUser,
    body: request.body,
    allowFeatures: true,
    allowPosition: true,
  });

  // A troca de senha encerra todas as sessões; quem trocou continua logado.
  if (request.body.password && userTryingToPatch.id === targetUser.id) {
    const newSession = await session.create(targetUser.id);
    controller.setSessionCookie(response, newSession.token);
  }

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:user:others",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

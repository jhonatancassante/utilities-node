import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import type { Feature } from "@/configs/features.ts";
import { NotFoundError } from "@/infra/errors.ts";
import authorization from "@/models/authorization.ts";
import character from "@/models/character.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:character"), getHandler],
      PATCH: [
        controller.canRequest("update:character"),
        controller.requireJsonObjectBody({
          action: "Envie um objeto com o campo content.",
        }),
        patchHandler,
      ],
      DELETE: [controller.canRequest("delete:character"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

// Personagem de outra conta responde 404, igual a um que não existe, para não
// revelar quais identificadores existem.
async function findOwnCharacter(request: ControllerRequest, feature: Feature) {
  const record = await character.findOneById(request.query.id);

  if (!authorization.can(request.context.user, feature, record)) {
    throw new NotFoundError({
      message: "O personagem informado não foi encontrado.",
      action: "Verifique o identificador do personagem e tente novamente.",
    });
  }

  return record;
}

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const record = await findOwnCharacter(request, "read:character");

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:character",
    record,
  );

  return response.status(200).json(secureOutputValues);
}

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user as User;
  const existing = await findOwnCharacter(request, "update:character");
  const record = await character.update(
    existing.id,
    userTryingToPatch.id,
    request.body.content,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:character",
    record,
  );

  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user as User;
  const existing = await findOwnCharacter(request, "delete:character");
  const record = await character.delete(existing.id, userTryingToDelete.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:character",
    record,
  );

  return response.status(200).json(secureOutputValues);
}

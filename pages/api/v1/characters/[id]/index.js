import controller from "@/infra/controller.js";
import { NotFoundError } from "@/infra/errors.js";
import authorization from "@/models/authorization.js";
import character from "@/models/character.js";

export const config = { api: { bodyParser: { sizeLimit: "1.5mb" } } };

export default controller.createController(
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
async function findOwnCharacter(request, feature) {
  const record = await character.findOneById(request.query.id);

  if (!authorization.can(request.context.user, feature, record)) {
    throw new NotFoundError({
      message: "O personagem informado não foi encontrado.",
      action: "Verifique o identificador do personagem e tente novamente.",
    });
  }

  return record;
}

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const record = await findOwnCharacter(request, "read:character");

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:character",
    record,
  );

  return response.status(200).json(secureOutputValues);
}

async function patchHandler(request, response) {
  const userTryingToUpdate = request.context.user;
  const existing = await findOwnCharacter(request, "update:character");
  const record = await character.update(
    existing.id,
    userTryingToUpdate.id,
    request.body.content,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToUpdate,
    "read:character",
    record,
  );

  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
  const existing = await findOwnCharacter(request, "delete:character");
  const record = await character.delete(existing.id, userTryingToDelete.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:character",
    record,
  );

  return response.status(200).json(secureOutputValues);
}

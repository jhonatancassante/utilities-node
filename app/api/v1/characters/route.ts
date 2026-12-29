import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import character, { MAX_CHARACTERS_PER_USER } from "@/models/character.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:character"), getHandler],
      POST: [
        controller.canRequest("create:character"),
        controller.requireJsonObjectBody({
          action: "Envie um objeto com o campo content.",
        }),
        postHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const records = await character.listByUser(userTryingToGet.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:character",
    { characters: records, limit: MAX_CHARACTERS_PER_USER },
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const record = await character.create(
    userTryingToPost.id,
    request.body.content,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:character",
    record,
  );

  return response.status(201).json(secureOutputValues);
}

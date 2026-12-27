import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import character, { MAX_CHARACTERS_PER_USER } from "@/models/character.js";

// A ficha pode ter até 1 MB (MAX_CONTENT_BYTES); o corpo leva uma margem para
// o envelope JSON.
export const config = { api: { bodyParser: { sizeLimit: "1.5mb" } } };

export default controller.createController(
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
  const userTryingToList = request.context.user;
  const records = await character.listByUser(userTryingToList.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToList,
    "read:character",
    { characters: records, limit: MAX_CHARACTERS_PER_USER },
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToCreate = request.context.user;
  const record = await character.create(
    userTryingToCreate.id,
    request.body.content,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToCreate,
    "read:character",
    record,
  );

  return response.status(201).json(secureOutputValues);
}

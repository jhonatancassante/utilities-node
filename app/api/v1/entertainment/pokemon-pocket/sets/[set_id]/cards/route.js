import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import pocketCollection from "@/models/pocket-collection.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { GET: [controller.canRequest("read:pocket_collection"), getHandler] },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const result = await pocketCollection.findCardsBySet(
    request.query.set_id,
    userTryingToGet.id,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:pocket_collection",
    result,
  );
  return response.status(200).json(secureOutputValues);
}

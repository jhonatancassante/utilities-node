import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import pocketCollection from "@/models/pocket-collection.js";

export default controller.createController(
  {
    PATCH: [
      controller.canRequest("update:pocket_collection"),
      controller.requireJsonObjectBody({
        action: "Envie um objeto com o campo collected.",
      }),
      patchHandler,
    ],
  },
  { middlewares: [controller.injectAnonymousOrUser] },
);

async function patchHandler(request, response) {
  const userTryingToUpdate = request.context.user;
  const record = await pocketCollection.setCollected(
    userTryingToUpdate.id,
    request.query.card_id,
    request.body.collected,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToUpdate,
    "update:pocket_collection",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

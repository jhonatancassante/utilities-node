import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import pocketCollection from "@/models/pocket-collection.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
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

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user as User;
  const record = await pocketCollection.setCollected(
    userTryingToPatch.id,
    request.query.card_id,
    request.body.collected,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "update:pocket_collection",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

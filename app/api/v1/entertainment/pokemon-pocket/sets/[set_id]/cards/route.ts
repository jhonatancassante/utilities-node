import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import pocketCollection from "@/models/pocket-collection.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { GET: [controller.canRequest("read:pocket_collection"), getHandler] },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user as User;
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

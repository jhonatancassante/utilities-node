import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import position from "@/models/position.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      DELETE: [controller.canRequest("delete:position"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user;
  const records = await position.deleteMany(request.body?.ids);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:position",
    records,
  );
  return response.status(200).json(secureOutputValues);
}

import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import position from "@/models/position.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:position"), getHandler],
      PATCH: [controller.canRequest("update:position"), patchHandler],
      DELETE: [controller.canRequest("delete:position"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const record = await position.findOneById(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:position",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user;
  const record = await position.update(request.query.id, request.body);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:position",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user;
  const record = await position.delete(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:position",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

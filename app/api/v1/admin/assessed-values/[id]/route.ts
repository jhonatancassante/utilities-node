import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import assessedValue from "@/models/assessed-value.ts";
import authorization from "@/models/authorization.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:assessed_value"), getHandler],
      PATCH: [controller.canRequest("update:assessed_value"), patchHandler],
      DELETE: [controller.canRequest("delete:assessed_value"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const record = await assessedValue.findOneById(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:assessed_value",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user;
  const record = await assessedValue.update(request.query.id, request.body);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:assessed_value",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user;
  const record = await assessedValue.delete(request.query.id);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:assessed_value",
    record,
  );
  return response.status(200).json(secureOutputValues);
}

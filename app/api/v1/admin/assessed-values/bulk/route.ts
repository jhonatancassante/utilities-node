import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import assessedValue from "@/models/assessed-value.ts";
import authorization from "@/models/authorization.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [controller.canRequest("create:assessed_value"), postHandler],
      DELETE: [controller.canRequest("delete:assessed_value"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user;
  const records = await assessedValue.createMany(request.body?.records);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:assessed_value",
    records,
  );
  return response.status(201).json(secureOutputValues);
}

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user;
  const records = await assessedValue.deleteMany(request.body?.ids);
  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:assessed_value",
    records,
  );
  return response.status(200).json(secureOutputValues);
}

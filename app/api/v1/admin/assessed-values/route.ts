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
      POST: [controller.canRequest("create:assessed_value"), postHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const records = await assessedValue.findAll();
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:assessed_value",
    records,
  );
  return response.status(200).json(secureOutputValues);
}

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user;
  const record = await assessedValue.create(request.body);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:assessed_value",
    record,
  );
  return response.status(201).json(secureOutputValues);
}

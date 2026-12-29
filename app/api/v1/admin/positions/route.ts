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
      POST: [controller.canRequest("create:position"), postHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const records = await position.findAll();
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:position",
    records,
  );
  return response.status(200).json(secureOutputValues);
}

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user;
  const record = await position.create(request.body);
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:position",
    record,
  );
  return response.status(201).json(secureOutputValues);
}

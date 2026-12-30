import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import position from "@/models/position.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { GET: [controller.canRequest("update:user:others"), getHandler] },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const positions = await position.findAll();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:position:options",
    positions,
  );

  return response.status(200).json(secureOutputValues);
}

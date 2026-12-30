import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import audit from "@/models/audit.ts";
import authorization from "@/models/authorization.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:audit"), getHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const page = await audit.listBanEvents(request.query);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:audit",
    page,
  );

  return response.status(200).json(secureOutputValues);
}

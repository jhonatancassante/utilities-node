import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import status from "@/models/status.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { GET: getHandler },
    { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const statusObject = {
    updated_at: new Date().toISOString(),
    dependencies: {
      database: await status.getDatabaseStatus(),
    },
  };

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:status",
    statusObject,
  );

  return response.status(200).json(secureOutputValues);
}

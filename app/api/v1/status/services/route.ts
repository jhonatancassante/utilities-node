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
  const secureOutputValues = authorization.filterOutput(
    request.context.user,
    "read:status:services",
    await status.getServicesStatus(),
  );

  return response.status(200).json(secureOutputValues);
}

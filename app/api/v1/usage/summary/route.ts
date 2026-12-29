import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import usage from "@/models/usage.ts";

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
  const summary = await usage.getSummary();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:usage_summary",
    summary,
  );

  return response.status(200).json(secureOutputValues);
}

import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import usage from "@/models/usage.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { GET: getHandler },
    { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const summary = await usage.getSummary();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:usage_summary",
    summary,
  );

  return response.status(200).json(secureOutputValues);
}

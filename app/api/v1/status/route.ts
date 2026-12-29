import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import status from "@/models/status.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { GET: getHandler },
    { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
  );

async function getHandler(request, response) {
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

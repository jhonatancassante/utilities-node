import controller from "@/infra/controller.js";
import audit from "@/models/audit.js";
import authorization from "@/models/authorization.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:audit"), getHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const page = await audit.listBanEvents(request.query);
  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:audit",
    page,
  );

  return response.status(200).json(secureOutputValues);
}

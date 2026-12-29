import controller from "@/infra/controller.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:user:others"), getHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const page = await user.list(request.query);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:others",
    page,
  );

  return response.status(200).json(secureOutputValues);
}

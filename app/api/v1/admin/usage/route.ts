import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import usage from "@/models/usage.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:usage"), getHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const { days, kind, slug } = request.query;
  const detail = await usage.getDetail({ days, kind, slug });

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:usage",
    detail,
  );

  return response.status(200).json(secureOutputValues);
}

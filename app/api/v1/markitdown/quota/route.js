import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.js";
import markitdown from "@/models/markitdown.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { GET: [controller.canRequest(MARKITDOWN_FEATURE), getHandler] },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const quota = await markitdown.getQuotaStatus();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:markdown_quota",
    quota,
  );

  return response.status(200).json(secureOutputValues);
}

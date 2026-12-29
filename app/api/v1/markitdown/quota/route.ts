import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.ts";
import markitdown from "@/models/markitdown.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { GET: [controller.canRequest(MARKITDOWN_FEATURE), getHandler] },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const quota = await markitdown.getQuotaStatus();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:markdown_quota",
    quota,
  );

  return response.status(200).json(secureOutputValues);
}

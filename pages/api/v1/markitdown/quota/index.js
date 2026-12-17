import controller from "@/infra/controller.js";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.js";
import markitdown from "@/models/markitdown.js";

export default controller.createController(
  { GET: [controller.canRequest(MARKITDOWN_FEATURE), getHandler] },
  { middlewares: [controller.injectAnonymousOrUser] },
);

async function getHandler(request, response) {
  return response.status(200).json(await markitdown.getQuotaStatus());
}

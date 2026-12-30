import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.ts";
import markitdown from "@/models/markitdown.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [
        controller.canRequest(MARKITDOWN_FEATURE),
        controller.requireJsonObjectBody({
          action: "Envie um objeto com `filename` e `size` (em bytes).",
        }),
        postHandler,
      ],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user as User;
  const ticket = await markitdown.createUploadTicket(
    userTryingToPost,
    request.body,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "create:markdown_ticket",
    ticket,
  );

  return response.status(201).json(secureOutputValues);
}

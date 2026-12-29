import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.js";
import markitdown from "@/models/markitdown.js";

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

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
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

import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.js";
import markitdown from "@/models/markitdown.js";

export default controller.createController(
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
  const userTryingToCreate = request.context.user;
  const ticket = await markitdown.createUploadTicket(
    userTryingToCreate,
    request.body,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToCreate,
    "create:markdown_ticket",
    ticket,
  );

  return response.status(201).json(secureOutputValues);
}

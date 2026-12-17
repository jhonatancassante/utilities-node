import controller from "@/infra/controller.js";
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
  const ticket = await markitdown.createUploadTicket(
    request.context.user,
    request.body,
  );

  return response.status(201).json(ticket);
}

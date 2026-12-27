import controller from "@/infra/controller.js";
import authorization from "@/models/authorization.js";
import emailChange from "@/models/email-change.js";

// Sem login: a posse do link enviado ao novo e-mail é a autorização.
export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { PATCH: patchHandler },
    { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
  );

async function patchHandler(request, response) {
  const userTryingToPatch = request.context.user;
  await emailChange.confirm(request.query.token_id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "update:email_change",
    { confirmed: true },
  );

  return response.status(200).json(secureOutputValues);
}

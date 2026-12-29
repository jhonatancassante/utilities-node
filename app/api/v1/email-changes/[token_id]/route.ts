import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import emailChange from "@/models/email-change.ts";

// Sem login: a posse do link enviado ao novo e-mail é a autorização.
export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    { PATCH: patchHandler },
    { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
  );

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user;
  await emailChange.confirm(request.query.token_id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "update:email_change",
    { confirmed: true },
  );

  return response.status(200).json(secureOutputValues);
}

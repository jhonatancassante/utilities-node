import controller from "@/infra/controller.js";
import emailChange from "@/models/email-change.js";

// Sem login: a posse do link enviado ao novo e-mail é a autorização.
export default controller.createController({ PATCH: patchHandler });

async function patchHandler(request, response) {
  await emailChange.confirm(request.query.token_id);

  return response.status(200).json({ confirmed: true });
}

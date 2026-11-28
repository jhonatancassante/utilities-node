import controller from "@/infra/controller.js";
import { ValidationError } from "@/infra/errors.js";
import passwordReset from "@/models/password-reset.js";

export default controller.createController(
  {
    GET: [controller.canRequest("update:password_reset"), getHandler],
    PATCH: [
      controller.canRequest("update:password_reset"),
      controller.requireJsonObjectBody({
        action: "Envie um objeto com o campo password.",
      }),
      patchHandler,
    ],
  },
  { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
);

async function getHandler(request, response) {
  const token = await passwordReset.findOneValidById(request.query.token_id);

  return response.status(200).json({ expires_at: token.expires_at });
}

async function patchHandler(request, response) {
  const newPassword = request.body.password;

  if (typeof newPassword !== "string" || !newPassword) {
    throw new ValidationError({
      message: "A senha é obrigatória.",
      action: "Informe uma senha para continuar.",
    });
  }

  const usedToken = await passwordReset.resetPassword(
    request.query.token_id,
    newPassword,
  );

  return response.status(200).json({ used_at: usedToken.used_at });
}

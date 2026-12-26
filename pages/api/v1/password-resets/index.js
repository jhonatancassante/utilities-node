import controller from "@/infra/controller.js";
import { ValidationError } from "@/infra/errors.js";
import passwordReset from "@/models/password-reset.js";
import { validateEmail } from "@/lib/shared/user-validation.js";

export default controller.createController(
  {
    POST: [
      controller.canRequest("create:password_reset"),
      controller.limitRequests("password-reset", {
        limit: 10,
        windowInSeconds: 60 * 60,
      }),
      controller.requireJsonObjectBody({
        action: "Envie um objeto com o campo email.",
      }),
      postHandler,
    ],
  },
  { middlewares: [controller.injectUserOrAnonymousOnInvalidSession] },
);

async function postHandler(request, response) {
  const providedEmail = request.body.email;
  const emailError = validateEmail(providedEmail);

  if (emailError) {
    throw new ValidationError(emailError);
  }

  await passwordReset.requestByEmail(providedEmail);

  // Resposta idêntica exista ou não uma conta, para não revelar e-mails.
  return response.status(200).json({
    message:
      "Se o e-mail informado estiver cadastrado, enviaremos as instruções para redefinir a senha.",
  });
}

import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import { ValidationError } from "@/infra/errors.ts";
import passwordReset from "@/models/password-reset.ts";
import { validateEmail } from "@/lib/shared/user-validation.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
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

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user;
  const providedEmail = request.body.email;
  const emailError = validateEmail(providedEmail);

  if (emailError) {
    throw new ValidationError(emailError);
  }

  await passwordReset.requestByEmail(providedEmail);

  // Resposta idêntica exista ou não uma conta, para não revelar e-mails.
  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "create:password_reset",
    {
      message:
        "Se o e-mail informado estiver cadastrado, enviaremos as instruções para redefinir a senha.",
    },
  );

  return response.status(200).json(secureOutputValues);
}

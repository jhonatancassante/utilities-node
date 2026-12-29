import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import { ValidationError } from "@/infra/errors.ts";
import { startSession } from "@/lib/server/start-session.ts";
import loginCode from "@/models/login-code.ts";
import user from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [
        controller.canRequest("create:session"),
        controller.limitRequests("login-code", {
          limit: 50,
          windowInSeconds: 15 * 60,
        }),
        controller.requireJsonObjectBody({
          action: "Envie um objeto com o campo code.",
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
  const { code } = request.body;

  if (typeof code !== "string" || !code) {
    throw new ValidationError({
      message: "O código de acesso é obrigatório.",
      action: "Informe o código recebido por e-mail.",
    });
  }

  const userId = await loginCode.consume(request.query.login_code_id, code);

  return startSession(response, await user.findOneById(userId));
}

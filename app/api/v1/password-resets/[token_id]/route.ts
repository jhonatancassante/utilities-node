import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import { ValidationError } from "@/infra/errors.ts";
import passwordReset from "@/models/password-reset.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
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

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const token = await passwordReset.findOneValidById(request.query.token_id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:password_reset",
    token,
  );

  return response.status(200).json(secureOutputValues);
}

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user;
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

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "update:password_reset",
    usedToken,
  );

  return response.status(200).json(secureOutputValues);
}

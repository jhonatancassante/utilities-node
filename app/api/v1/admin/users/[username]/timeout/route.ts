import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import user, { type User } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";
import { ValidationError } from "@/infra/errors.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [
        controller.canRequest("update:user:status"),
        controller.requireJsonObjectBody({
          message: "Informe a data e hora de término da suspensão.",
          action: "Envie timeout_until como uma data/hora ISO 8601 futura.",
        }),
        postHandler,
      ],
      DELETE: [controller.canRequest("update:user:status"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  if (typeof request.body.timeout_until !== "string") {
    throw new ValidationError({
      message: "Informe a data e hora de término da suspensão.",
      action: "Envie timeout_until como uma data/hora ISO 8601 futura.",
    });
  }

  const userTryingToPost = request.context.user as User;
  const updatedUser = await updateTimeout(
    request,
    userTryingToPost,
    request.body.timeout_until,
  );

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:user:others",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user as User;
  const updatedUser = await updateTimeout(request, userTryingToDelete, null);

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:user:others",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

async function updateTimeout(
  request: ControllerRequest,
  actor: User,
  timeoutUntil: string | null,
) {
  const updatedUser = await user.setTimeoutStatus(
    request.query.username,
    timeoutUntil,
    actor.id,
  );

  return user.findOneById(updatedUser.id);
}

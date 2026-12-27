import controller from "@/infra/controller.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";
import { ValidationError } from "@/infra/errors.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      GET: [controller.canRequest("read:user:others"), getHandler],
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

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  await user.validateStatusChangeEligibility(request.query.username);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:timeout",
    { allowed: true },
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  if (typeof request.body.timeout_until !== "string") {
    throw new ValidationError({
      message: "Informe a data e hora de término da suspensão.",
      action: "Envie timeout_until como uma data/hora ISO 8601 futura.",
    });
  }

  const userTryingToPost = request.context.user;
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

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
  const updatedUser = await updateTimeout(request, userTryingToDelete, null);

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:user:others",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

async function updateTimeout(request, actor, timeoutUntil) {
  const updatedUser = await user.setTimeoutStatus(
    request.query.username,
    timeoutUntil,
    actor.id,
  );

  return user.findOneById(updatedUser.id);
}

import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import user, { type User } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [controller.canRequest("update:user:status"), postHandler],
      DELETE: [controller.canRequest("update:user:status"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user as User;
  const updatedUser = await updateBanStatus(request, userTryingToPost, true);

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
  const updatedUser = await updateBanStatus(request, userTryingToDelete, false);

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:user:others",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

async function updateBanStatus(
  request: ControllerRequest,
  actor: User,
  isBanned: boolean,
) {
  const updatedUser = await user.setBanStatus(
    request.query.username,
    isBanned,
    actor.id,
  );

  return user.findOneById(updatedUser.id);
}

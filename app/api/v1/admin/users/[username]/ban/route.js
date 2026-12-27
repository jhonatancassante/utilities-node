import controller from "@/infra/controller.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [controller.canRequest("update:user:status"), postHandler],
      DELETE: [controller.canRequest("update:user:status"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
  const updatedUser = await updateBanStatus(request, userTryingToPost, true);

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:user:others",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
  const updatedUser = await updateBanStatus(request, userTryingToDelete, false);

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:user:others",
    updatedUser,
  );

  return response.status(200).json(secureOutputValues);
}

async function updateBanStatus(request, actor, isBanned) {
  const updatedUser = await user.setBanStatus(
    request.query.username,
    isBanned,
    actor.id,
  );

  return user.findOneById(updatedUser.id);
}

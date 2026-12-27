import controller from "@/infra/controller.js";
import role from "@/models/role.js";
import authorization from "@/models/authorization.js";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      PATCH: [controller.canRequest("update:role"), patchHandler],
      DELETE: [controller.canRequest("delete:role"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function patchHandler(request, response) {
  const userTryingToPatch = request.context.user;
  const updatedRole = await role.update(request.query.id, request.body, {
    actorUserId: userTryingToPatch.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToPatch,
    "read:role",
    updatedRole,
  );

  return response.status(200).json(secureOutputValues);
}

async function deleteHandler(request, response) {
  const userTryingToDelete = request.context.user;
  const deletedRole = await role.delete(request.query.id, {
    actorUserId: userTryingToDelete.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToDelete,
    "read:role",
    deletedRole,
  );

  return response.status(200).json(secureOutputValues);
}

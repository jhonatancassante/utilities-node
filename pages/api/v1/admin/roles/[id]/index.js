import controller from "@/infra/controller.js";
import role from "@/models/role.js";
import authorization from "@/models/authorization.js";

export default controller.createController(
  {
    PATCH: [controller.canRequest("update:role"), patchHandler],
    DELETE: [controller.canRequest("delete:role"), deleteHandler],
  },
  { middlewares: [controller.injectAnonymousOrUser] },
);

async function patchHandler(request, response) {
  const userTryingToUpdate = request.context.user;
  const updatedRole = await role.update(request.query.id, request.body, {
    actorUserId: userTryingToUpdate.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToUpdate,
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

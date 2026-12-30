import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import role from "@/models/role.ts";
import authorization from "@/models/authorization.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      PATCH: [controller.canRequest("update:role"), patchHandler],
      DELETE: [controller.canRequest("delete:role"), deleteHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function patchHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPatch = request.context.user as User;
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

async function deleteHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToDelete = request.context.user as User;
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

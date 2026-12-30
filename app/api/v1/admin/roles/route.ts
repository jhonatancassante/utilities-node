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
      // Quem escolhe o perfil de acesso de um usuário precisa da lista.
      GET: [
        controller.canRequest(
          "create:role",
          "update:role",
          "delete:role",
          "update:user:role",
        ),
        getHandler,
      ],
      POST: [controller.canRequest("create:role"), postHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user;
  const roles = await role.findAll();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:role",
    roles,
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user as User;
  const newRole = await role.create(request.body, {
    actorUserId: userTryingToPost.id,
  });

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:role",
    newRole,
  );

  return response.status(201).json(secureOutputValues);
}

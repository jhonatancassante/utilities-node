import controller from "@/infra/controller.js";
import role from "@/models/role.js";
import authorization from "@/models/authorization.js";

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

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const roles = await role.findAll();

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:role",
    roles,
  );

  return response.status(200).json(secureOutputValues);
}

async function postHandler(request, response) {
  const userTryingToPost = request.context.user;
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
